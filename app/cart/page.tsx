'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface CartItem {
  id: string;
  name: string;
  price: number;
  image_url: string;
  quantity: number;
}

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Tarjeta / Transferencia Bancaria');

  useEffect(() => {
    loadCart();
  }, []);

  function loadCart() {
    const savedCart = localStorage.getItem('tuning_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Error al cargar el carrito:', e);
      }
    }
  }

  const updateQuantity = (id: string, delta: number) => {
    const updated = cart
      .map((item) => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      })
      .filter(Boolean) as CartItem[];

    setCart(updated);
    localStorage.setItem('tuning_cart', JSON.stringify(updated));
  };

  const removeItem = (id: string) => {
    const updated = cart.filter((item) => item.id !== id);
    setCart(updated);
    localStorage.setItem('tuning_cart', JSON.stringify(updated));
  };

  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();

    if (cart.length === 0) {
      alert('Tu carrito está vacío.');
      return;
    }

    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim() || !shippingAddress.trim()) {
      alert('Por favor completa todos los campos de información personal y de envío.');
      return;
    }

    setLoading(true);

    try {
      const { error: orderError } = await supabase
        .from('orders')
        .insert([
          {
            customer_name: customerName,
            customer_email: customerEmail,
            customer_phone: customerPhone,
            shipping_address: shippingAddress,
            total_amount: totalAmount,
            status: 'Pendiente',
            payment_method: paymentMethod,
          },
        ])
        .select()
        .single();

      if (orderError) throw orderError;

      for (const item of cart) {
        const { data: currentProduct, error: fetchProdError } = await supabase
          .from('products')
          .select('id, stock')
          .eq('id', item.id)
          .single();

        if (fetchProdError) {
          console.error('No se pudo leer el producto para descontar stock:', item.id, fetchProdError);
          continue;
        }

        if (currentProduct) {
          const currentStock = Number(currentProduct.stock ?? 0);
          const newStock = Math.max(0, currentStock - Number(item.quantity));

          const { data: updatedRows, error: updateError } = await supabase
            .from('products')
            .update({ stock: newStock })
            .eq('id', currentProduct.id)
            .select('id, stock');

          if (updateError) {
            console.error('Error al actualizar stock:', updateError);
            alert('Error al descontar stock en Supabase: ' + updateError.message);
          } else if (!updatedRows || updatedRows.length === 0) {
            alert(
              'Aviso: Supabase no permitió actualizar el stock (revisa las políticas RLS de la tabla products para permitir UPDATE).'
            );
          }
        }
      }

      localStorage.removeItem('tuning_cart');
      alert('¡Pedido confirmado con éxito! Stock actualizado y orden registrada.');
      window.location.replace('/');
    } catch (error: any) {
      console.error('Error al procesar la orden:', error);
      alert('Error al procesar la compra: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-amber-500 selection:text-black">
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <span className="text-xl font-black tracking-wider text-amber-400">CARRITO DE COMPRAS</span>
          <a
            href="/"
            className="text-xs font-semibold text-zinc-400 hover:text-amber-400 transition-colors"
          >
            ← Volver a la Tienda
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {cart.length === 0 ? (
          <div className="text-center py-24 bg-zinc-900/30 border border-zinc-800 rounded-3xl space-y-4">
            <p className="text-zinc-300 text-sm font-semibold">Tu carrito de compras está vacío</p>
            <p className="text-zinc-500 text-xs">Agrega accesorios de alto rendimiento para comenzar tu pedido.</p>
            <a
              href="/"
              className="inline-block bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold px-6 py-3 rounded-xl transition-colors shadow-lg"
            >
              Explorar Catálogo
            </a>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-lg font-bold text-white border-l-4 border-amber-500 pl-3">
                Artículos Seleccionados ({cart.reduce((acc, i) => acc + i.quantity, 0)})
              </h2>

              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="bg-zinc-900/40 border border-zinc-800 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md"
                  >
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <img
                        src={item.image_url || 'https://via.placeholder.com/100'}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-xl border border-zinc-800 bg-zinc-950 flex-shrink-0"
                      />
                      <div>
                        <h4 className="font-bold text-white text-sm line-clamp-1">{item.name}</h4>
                        <p className="text-amber-400 text-xs font-black mt-1">
                          ${Number(item.price).toLocaleString('es-MX')} MXN
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between w-full sm:w-auto gap-4">
                      <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          className="px-3 py-1 text-xs text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                        >
                          -
                        </button>
                        <span className="px-3 text-xs font-bold text-white">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          className="px-3 py-1 text-xs text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl space-y-6 h-fit shadow-xl">
              <h3 className="text-base font-bold text-amber-400 border-b border-zinc-800 pb-3">
                Datos de Envío y Pago
              </h3>

              <div className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-bold block uppercase text-[10px]">Nombre Completo</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej. Luis Yañez"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl p-3 text-white outline-none transition-colors"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-bold block uppercase text-[10px]">Correo Electrónico</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl p-3 text-white outline-none transition-colors"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-bold block uppercase text-[10px]">Teléfono de Contacto</label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="7228353292"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl p-3 text-white outline-none transition-colors"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-bold block uppercase text-[10px]">Dirección de Envío</label>
                  <textarea
                    rows={2}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Calle, Número, Colonia, Ciudad..."
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl p-3 text-white outline-none transition-colors"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-bold block uppercase text-[10px]">Método de Pago</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500 rounded-xl p-3 text-amber-400 font-bold outline-none cursor-pointer"
                  >
                    <option value="Tarjeta / Transferencia Bancaria">Tarjeta / Transferencia Bancaria</option>
                    <option value="Efectivo en Taller">Efectivo (Pago al Instalar)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 space-y-2">
                <div className="flex justify-between items-center text-xs text-zinc-400">
                  <span>Subtotal</span>
                  <span>${totalAmount.toLocaleString('es-MX')} MXN</span>
                </div>
                <div className="flex justify-between items-center text-xs text-zinc-400">
                  <span>Envío Taller / Domicilio</span>
                  <span className="text-amber-400 font-bold">GRATIS</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-zinc-800">
                  <span className="text-sm font-bold text-white uppercase">Total</span>
                  <span className="text-xl font-black text-amber-400">
                    ${totalAmount.toLocaleString('es-MX')} MXN
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-500 hover:bg-amber-400 text-black font-black py-3.5 rounded-xl text-xs transition-colors shadow-lg shadow-amber-500/10 cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Procesando Orden...' : 'Confirmar y Pagar Pedido'}
              </button>
            </div>
          </form>
        )}
      </main>

      <footer className="border-t border-zinc-800 bg-zinc-950 py-8 text-center text-zinc-500 text-xs mt-12">
        <p>© 2026 Tuning Tech Pro Shop. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}