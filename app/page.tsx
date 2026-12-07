'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Toast from '@/components/Toast';
import ProductModal from '@/components/ProductModal';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image_url: string;
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  image_url: string;
  quantity: number;
}

export default function StorePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<number>(25000);
  const [sortBy, setSortBy] = useState<string>('recientes');
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('success');
  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);

  const categories = ['Todos', 'Iluminación', 'Escapes', 'Rendimiento', 'Estética', 'Audio'];

  const triggerToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  useEffect(() => {
    fetchProducts();
    updateCartCount();
  }, []);

  useEffect(() => {
    let result = [...products];

    if (selectedCategory !== 'Todos') {
      result = result.filter((item) => item.category === selectedCategory);
    }

    if (searchQuery.trim() !== '') {
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    result = result.filter((item) => Number(item.price) <= maxPrice);

    if (sortBy === 'menor-precio') {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'mayor-precio') {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'recientes') {
      result.sort((a, b) => Number(b.id) - Number(a.id));
    }

    setFilteredProducts(result);
  }, [selectedCategory, searchQuery, maxPrice, sortBy, products]);

  async function fetchProducts() {
    try {
      const { data, error } = await supabase.from('products').select('*').order('id', { ascending: false });
      if (error) throw error;
      if (data) {
        setProducts(data);
        setFilteredProducts(data);
      }
    } catch (error) {
      console.error('Error al cargar productos:', error);
    } finally {
      setLoading(false);
    }
  }

  function updateCartCount() {
    const savedCart = localStorage.getItem('tuning_cart');
    if (savedCart) {
      try {
        const cart: CartItem[] = JSON.parse(savedCart);
        const total = cart.reduce((acc, item) => acc + item.quantity, 0);
        setCartCount(total);
      } catch (e) {
        console.error(e);
      }
    }
  }

  const handleAddToCart = (product: Product) => {
    const savedCart = localStorage.getItem('tuning_cart');
    let cart = savedCart ? JSON.parse(savedCart) : [];

    const existingIndex = cart.findIndex((item: any) => item.id === product.id);

    if (existingIndex > -1) {
      cart[existingIndex].quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        quantity: 1,
      });
    }

    localStorage.setItem('tuning_cart', JSON.stringify(cart));
    updateCartCount();
    triggerToast(`¡${product.name} agregado al carrito!`, 'success');
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-amber-500 selection:text-black">
      <Toast message={toastMessage} type={toastType} />
      <ProductModal
        product={selectedProductForModal}
        onClose={() => setSelectedProductForModal(null)}
        onAddToCart={handleAddToCart}
      />

      <header className="border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <span className="text-xl font-black tracking-wider text-amber-400">TUNING TECH PRO SHOP</span>

          <div className="flex items-center gap-3">
            <a
              href="/cotizador"
              className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-amber-400 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>🛠️ Cotizador</span>
            </a>

            <a
              href="/admin/login"
              className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-400 px-3 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm cursor-pointer hidden sm:inline-block"
            >
              ⚙️ Admin
            </a>

            <a
              href="/cart"
              className="bg-amber-500 hover:bg-amber-400 text-black px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 shadow-lg shadow-amber-500/10 cursor-pointer"
            >
              🛒 Carrito{' '}
              {cartCount > 0 && (
                <span className="bg-black text-amber-400 px-1.5 py-0.5 rounded-full text-[10px]">{cartCount}</span>
              )}
            </a>
          </div>
        </div>
      </header>

      <section className="relative px-6 py-16 md:py-24 border-b border-zinc-800 bg-gradient-to-b from-zinc-950 to-black text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="space-y-4">
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white">
              POTENCIA Y ESTILO <span className="text-amber-400">AUTOMOTRIZ</span>
            </h1>
            <p className="text-zinc-400 text-sm md:text-base">
              Explora nuestro catálogo de alto rendimiento y tecnología avanzada para llevar tu vehículo al siguiente nivel.
            </p>
          </div>

          <div className="relative max-w-xl mx-auto">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 Buscar escapes, turbos, filtros, rines..."
              className="w-full bg-zinc-900 border border-zinc-700 hover:border-amber-500/50 focus:border-amber-500 rounded-2xl py-3.5 px-5 text-sm text-white placeholder-zinc-500 outline-none transition-colors shadow-xl"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-xs font-bold cursor-pointer bg-zinc-800 px-2 py-1 rounded-lg"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-12 space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h2 className="text-xl font-bold text-white border-l-4 border-amber-500 pl-3">Catálogo de Accesorios</h2>
          <span className="text-xs text-zinc-500">{filteredProducts.length} productos disponibles</span>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl flex flex-col lg:flex-row justify-between items-center gap-4 shadow-lg">
          <div className="flex flex-wrap gap-2 w-full lg:w-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-black shadow-md shadow-amber-500/10'
                    : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto justify-end">
            <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 px-3 py-2 rounded-xl">
              <span className="text-[10px] text-zinc-400 uppercase font-bold">Precio Máx:</span>
              <span className="text-xs font-black text-amber-400">${maxPrice.toLocaleString('es-MX')} MXN</span>
              <input
                type="range"
                min="500"
                max="25000"
                step="500"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-28 accent-amber-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 px-3 py-2 rounded-xl">
              <span className="text-[10px] text-zinc-400 uppercase font-bold">Ordenar:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-xs text-amber-400 font-bold outline-none cursor-pointer"
              >
                <option value="recientes" className="bg-zinc-900 text-white">Más Recientes</option>
                <option value="menor-precio" className="bg-zinc-900 text-white">Menor Precio</option>
                <option value="mayor-precio" className="bg-zinc-900 text-white">Mayor Precio</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-24 text-amber-400 animate-pulse">
            Cargando catálogo de ingeniería...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-24 bg-zinc-900/30 border border-zinc-800 rounded-2xl space-y-2">
            <p className="text-zinc-300 text-sm font-semibold">No se encontraron accesorios en este rango de precios</p>
            <p className="text-zinc-500 text-xs">Intenta ajustar el filtro de precio máximo o el término de búsqueda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const stockValue = Number(product.stock ?? 10);
              const isOutOfStock = stockValue <= 0;

              return (
                <div
                  key={product.id}
                  className="bg-zinc-900/40 border border-zinc-800 hover:border-amber-500/50 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col group shadow-lg relative"
                >
                  <div
                    onClick={() => setSelectedProductForModal(product)}
                    className="relative aspect-square bg-zinc-950 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={product.image_url || 'https://via.placeholder.com/400'}
                      alt={product.name}
                      className={`object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ${
                        isOutOfStock ? 'opacity-40 grayscale' : ''
                      }`}
                    />

                    <span className="absolute top-3 left-3 bg-black/70 backdrop-blur-md border border-zinc-800 text-amber-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider z-10">
                      {product.category}
                    </span>

                    {isOutOfStock ? (
                      <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                        <span className="bg-red-600 text-white font-black text-sm tracking-widest px-4 py-2 rounded-xl shadow-2xl border-2 border-red-400 rotate-[-12deg] uppercase">
                          SOLD OUT
                        </span>
                      </div>
                    ) : (
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="bg-amber-500 text-black font-bold text-xs px-4 py-2 rounded-xl shadow-lg">
                          👁️ Vista Rápida
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex flex-col flex-1 justify-between space-y-4">
                    <div className="space-y-1">
                      <h3
                        onClick={() => setSelectedProductForModal(product)}
                        className="font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-1 cursor-pointer"
                      >
                        {product.name}
                      </h3>
                      <p className="text-zinc-400 text-xs line-clamp-2">
                        {product.description || 'Accesorio de alta gama para optimización automotriz.'}
                      </p>

                      <div className="pt-1">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            isOutOfStock
                              ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {isOutOfStock ? '🔴 Agotado' : `📦 Stock: ${stockValue} disp.`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                      <div>
                        <span className="text-[10px] text-zinc-500 block uppercase">Precio</span>
                        <span className="text-lg font-black text-amber-400">
                          ${Number(product.price).toLocaleString('es-MX')}
                        </span>
                      </div>
                      <button
                        onClick={() => !isOutOfStock && handleAddToCart(product)}
                        disabled={isOutOfStock}
                        className={`text-xs font-bold px-4 py-2 rounded-lg transition-colors shadow-md ${
                          isOutOfStock
                            ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                            : 'bg-amber-500 hover:bg-amber-400 text-black cursor-pointer'
                        }`}
                      >
                        {isOutOfStock ? 'Sin Stock' : 'Agregar'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-800 bg-zinc-950 py-8 text-center text-zinc-500 text-xs">
        <p>© 2026 Tuning Tech Pro Shop. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}