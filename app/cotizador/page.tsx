'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  image_url: string;
}

export default function CotizadorPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [includeInstallation, setIncludeInstallation] = useState<boolean>(true);
  const [vehicleType, setVehicleType] = useState<string>('Auto Sedán / Hatchback');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const { data, error } = await supabase.from('products').select('*').order('name');
      if (error) throw error;
      if (data) {
        setProducts(data);
        if (data.length > 0) setSelectedProductId(data[0].id);
      }
    } catch (error) {
      console.error('Error al cargar productos:', error);
    } finally {
      setLoading(false);
    }
  }

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const productPrice = selectedProduct ? Number(selectedProduct.price) : 0;
  const isOutOfStock = selectedProduct ? Number(selectedProduct.stock ?? 10) <= 0 : false;

  const getInstallationCost = () => {
    if (!includeInstallation) return 0;
    let baseCost = 600;
    if (vehicleType === 'SUV / camioneta') baseCost += 300;
    if (vehicleType === 'Deportivo de alta gama') baseCost += 600;
    return baseCost;
  };

  const installationCost = getInstallationCost();
  const estimatedTotal = productPrice + installationCost;

  const handleAddCotizedToCart = () => {
    if (!selectedProduct || isOutOfStock) return;

    const savedCart = localStorage.getItem('tuning_cart');
    let cart = savedCart ? JSON.parse(savedCart) : [];

    cart.push({
      id: selectedProduct.id,
      name: `${selectedProduct.name} ${includeInstallation ? '(Con Instalación en Taller)' : ''}`,
      price: estimatedTotal,
      image_url: selectedProduct.image_url,
      quantity: 1,
    });

    localStorage.setItem('tuning_cart', JSON.stringify(cart));
    alert(`¡Cotización agregada al carrito con éxito ($${estimatedTotal.toLocaleString('es-MX')} MXN)!`);
    window.location.href = '/cart';
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-amber-500 selection:text-black">
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <span className="text-xl font-black tracking-wider text-amber-400">SIMULADOR DE COTIZACIÓN</span>
          <a
            href="/"
            className="text-xs font-semibold text-zinc-400 hover:text-amber-400 transition-colors"
          >
            ← Volver a la Tienda
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-2xl md:text-4xl font-black tracking-tight text-white">
            COTIZADOR DE <span className="text-amber-400">INSTALACIÓN Y ACCESORIOS</span>
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm max-w-xl mx-auto">
            Selecciona el accesorio de alto rendimiento que deseas para tu vehículo y calcula el costo total incluyendo mano de obra especializada en taller.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-24 text-amber-400 animate-pulse text-sm">
            Cargando inventario para cotización...
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900/30 border border-zinc-800 rounded-2xl space-y-2">
            <p className="text-zinc-300 text-sm">No hay productos registrados en el catálogo todavía.</p>
            <a href="/admin/login" className="text-amber-400 text-xs hover:underline">Ir al panel admin para registrar productos</a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-zinc-900/40 border border-zinc-800 p-8 rounded-2xl shadow-2xl">
            <div className="space-y-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 border-b border-zinc-800 pb-2">
                1. Configura tu Proyecto
              </h2>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Seleccionar Accesorio</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none cursor-pointer"
                >
                  {products.map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      {prod.name} (${Number(prod.price).toLocaleString('es-MX')} MXN) {Number(prod.stock ?? 10) <= 0 ? ' - AGOTADO' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Tipo de Vehículo</label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:border-amber-500 outline-none cursor-pointer"
                >
                  <option value="Auto Sedán / Hatchback">Auto Sedán / Hatchback</option>
                  <option value="SUV / camioneta">SUV / Camioneta (+ $300 MXN obra de taller)</option>
                  <option value="Deportivo de alta gama">Deportivo de alta gama (+ $600 MXN obra de taller)</option>
                </select>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-3 cursor-pointer bg-zinc-950 border border-zinc-800 p-3.5 rounded-xl hover:border-amber-500/50 transition-colors">
                  <input
                    type="checkbox"
                    checked={includeInstallation}
                    onChange={(e) => setIncludeInstallation(e.target.checked)}
                    className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-white block">Incluir Instalación Profesional en Taller</span>
                    <span className="text-zinc-400">Garantía de ajuste y calibración en banco de pruebas.</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="bg-zinc-950 border border-zinc-800 p-6 rounded-xl flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 border-b border-zinc-800 pb-2">
                  2. Desglose del Presupuesto
                </h2>

                {selectedProduct && (
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between text-zinc-400">
                      <span>Pieza: <strong className="text-white">{selectedProduct.name}</strong></span>
                      <span className="text-amber-400 font-bold">${productPrice.toLocaleString('es-MX')} MXN</span>
                    </div>

                    <div className="flex justify-between text-zinc-400">
                      <span>Mano de Obra Taller:</span>
                      <span className="text-white font-bold">${installationCost.toLocaleString('es-MX')} MXN</span>
                    </div>

                    <div className="flex justify-between text-zinc-400">
                      <span>Categoría:</span>
                      <span className="text-zinc-300 uppercase">{selectedProduct.category}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4 pt-4 border-t border-zinc-800">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-zinc-400 uppercase">Total Estimado</span>
                  <span className="text-2xl font-black text-amber-400">${estimatedTotal.toLocaleString('es-MX')} MXN</span>
                </div>

                <button
                  onClick={handleAddCotizedToCart}
                  disabled={isOutOfStock}
                  className={`w-full font-bold py-3.5 rounded-xl text-xs transition-colors shadow-lg ${
                    isOutOfStock
                      ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      : 'bg-amber-500 hover:bg-amber-400 text-black shadow-amber-500/10 cursor-pointer'
                  }`}
                >
                  {isOutOfStock ? '🔴 Producto Agotado' : '🛒 Enviar Cotización al Carrito'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-800 bg-zinc-950 py-8 text-center text-zinc-500 text-xs">
        <p>© 2026 Tuning Tech Pro Shop. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}