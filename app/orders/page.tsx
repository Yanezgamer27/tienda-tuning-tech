'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface Order {
  id: string;
  created_at: string;
  total: number;
  status: string;
  payment_method: string;
  shipping_address: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    fetchUserOrders();
  }, []);

  async function fetchUserOrders() {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        alert('Debes iniciar sesión para ver tu historial de pedidos.');
        window.location.href = '/login';
        return;
      }

      setUserEmail(session.user.email || 'Cliente');

      // Consultar los pedidos del usuario autenticado
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setOrders(data);
    } catch (error: any) {
      console.error('Error al cargar pedidos:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-amber-500 selection:text-black">
      {/* Cabecera */}
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <span className="text-xl font-black tracking-wider text-amber-400">HISTORIAL DE PEDIDOS</span>
          <a
            href="/"
            className="text-xs font-semibold text-zinc-400 hover:text-amber-400 transition-colors"
          >
            ← Volver a la Tienda
          </a>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
            MIS <span className="text-amber-400">COMPRAS</span>
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm">
            Consulta el estatus en tiempo real de tus pedidos realizados en Tuning Tech Pro Shop.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-24 text-amber-400 animate-pulse text-sm">
            Cargando tus pedidos...
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900/30 border border-zinc-800 rounded-2xl space-y-3">
            <p className="text-zinc-300 text-sm font-semibold">Aún no tienes pedidos registrados</p>
            <p className="text-zinc-500 text-xs">Cuando realices una compra en la tienda, aparecerá reflejada aquí.</p>
            <a
              href="/"
              className="inline-block mt-2 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold px-5 py-2.5 rounded-xl transition-colors"
            >
              Explorar Catálogo
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-zinc-900/40 border border-zinc-800 hover:border-amber-500/50 p-6 rounded-2xl transition-all space-y-4 shadow-lg"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-zinc-800 pb-3">
                  <div>
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">ID de Orden</span>
                    <span className="text-xs font-mono text-amber-400">#{order.id}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-400">
                      {new Date(order.created_at).toLocaleDateString('es-MX', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-bold px-3 py-1 rounded-full uppercase">
                      {order.status || 'En Proceso'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-zinc-500 block">Método de Pago</span>
                    <strong className="text-white uppercase">{order.payment_method || 'Tarjeta / Transferencia'}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Dirección de Envío</span>
                    <strong className="text-white truncate block">{order.shipping_address || 'No especificada'}</strong>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-zinc-800/80">
                  <span className="text-xs font-bold text-zinc-400 uppercase">Total Pagado</span>
                  <span className="text-lg font-black text-amber-400">
                    ${Number(order.total).toLocaleString('es-MX')} MXN
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 bg-zinc-950 py-8 text-center text-zinc-500 text-xs">
        <p>© 2026 Tuning Tech Pro Shop. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}