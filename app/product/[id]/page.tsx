'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image_url: string;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProductDetail();
    }
  }, [id]);

  async function fetchProductDetail() {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (data) setProduct(data);
    } catch (error) {
      console.error('Error al cargar detalle del producto:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddToCart = () => {
    if (!product) return;

    const savedCart = localStorage.getItem('tuning_cart');
    let cart = savedCart ? JSON.parse(savedCart) : [];

    const existingIndex = cart.findIndex((item: any) => item.id === product.id);

    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        quantity: quantity,
      });
    }

    localStorage.setItem('tuning_cart', JSON.stringify(cart));
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-amber-400 flex items-center justify-center font-sans">
        <p className="animate-pulse">Cargando especificaciones del accesorio...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 font-sans space-y-4">
        <h1 className="text-xl font-bold text-red-400">Accesorio no encontrado</h1>
        <a href="/" className="bg-amber-500 text-black px-6 py-2.5 rounded-lg font-bold text-sm">
          Regresar al Catálogo
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
          <button
            onClick={() => router.push('/')}
            className="text-zinc-400 hover:text-amber-400 text-xs font-semibold transition-colors cursor-pointer"
          >
            ← Volver al Catálogo Principal
          </button>
          <a
            href="/cart"
            className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-amber-400 px-4 py-2 rounded-lg text-xs font-bold transition-colors"
          >
            🛒 Ver Carrito
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center bg-zinc-900/40 border border-zinc-800/80 p-8 rounded-3xl shadow-2xl">
          <div className="relative aspect-square rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 flex items-center justify-center">
            <img
              src={product.image_url || 'https://via.placeholder.com/500'}
              alt={product.name}
              className="object-cover w-full h-full hover:scale-105 transition-transform duration-500"
            />
            <span className="absolute top-4 left-4 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              {product.category}
            </span>
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-white mb-2">{product.name}</h1>
              <p className="text-3xl font-black text-amber-400">
                ${Number(product.price).toLocaleString('es-MX')} <span className="text-xs font-normal text-zinc-400">MXN</span>
              </p>
            </div>

            <div className="border-t border-zinc-800 pt-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Especificaciones Técnicas</h3>
              <p className="text-zinc-300 text-sm leading-relaxed">
                {product.description || 'Accesorio de alto rendimiento diseñado bajo estrictos estándares de ingeniería automotriz para maximizar potencia y estética.'}
              </p>
            </div>

            <div className="flex items-center gap-4 border-t border-zinc-800 pt-4">
              <span className="text-xs text-zinc-400 font-semibold">Disponibilidad:</span>
              <span className="text-xs font-bold text-green-400 bg-green-500/10 border border-green-500/20 px-2.5 py-1 rounded-full">
                {product.stock > 0 ? `${product.stock} unidades en stock` : 'Agotado'}
              </span>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs text-zinc-400 font-medium">Cantidad:</span>
                <div className="flex items-center border border-zinc-800 rounded-lg bg-zinc-950">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1.5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 text-sm font-bold text-white">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock || 10, quantity + 1))}
                    className="px-3 py-1.5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3.5 rounded-xl text-sm transition-colors shadow-lg shadow-amber-500/10 cursor-pointer flex items-center justify-center gap-2"
              >
                {added ? '✓ ¡Agregado al Carrito!' : 'Agregar al Carrito'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}