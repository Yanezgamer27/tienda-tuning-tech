'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image_url: string;
}

interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  total_amount: number;
  status: string;
  payment_method: string;
  created_at: string;
}

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const router = useRouter();
  
  // Estado para el formulario de nuevo producto
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Iluminación',
    stock: '',
    image_url: '',
  });

  // Estado para el modal de edición de producto
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    checkAdminAuth();
  }, []);

  async function checkAdminAuth() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push('/admin/login');
        return;
      }

      const { data: adminData } = await supabase
        .from('admins')
        .select('*')
        .eq('email', session.user.email)
        .single();

      if (!adminData) {
        await supabase.auth.signOut();
        router.push('/admin/login');
        return;
      }

      fetchProducts();
      fetchOrders();
    } catch (error) {
      console.error('Error de autorización:', error);
      router.push('/admin/login');
    } finally {
      setCheckingAuth(false);
    }
  }

  async function fetchProducts() {
    try {
      const { data, error } = await supabase.from('products').select('*').order('id', { ascending: false });
      if (error) throw error;
      if (data) setProducts(data);
    } catch (error) {
      console.error('Error al cargar productos:', error);
    }
  }

  async function fetchOrders() {
    try {
      const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      if (data) setOrders(data);
    } catch (error) {
      console.error('Error al cargar órdenes:', error);
    }
  }

  async function updateOrderStatus(orderId: string, newStatus: string) {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;
      fetchOrders();
      alert('Estatus de la orden actualizado correctamente.');
    } catch (error: any) {
      console.error('Error al actualizar estatus:', error);
      alert('Error: ' + error.message);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/admin/login');
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.price) {
      alert('Por favor completa al menos el nombre y el precio.');
      return;
    }

    try {
      setLoading(true);
      const { error } = await supabase.from('products').insert([
        {
          name: form.name,
          description: form.description,
          price: parseFloat(form.price),
          category: form.category,
          stock: parseInt(form.stock) || 10,
          image_url: form.image_url,
        },
      ]);

      if (error) throw error;

      setForm({ name: '', description: '', price: '', category: 'Iluminación', stock: '', image_url: '' });
      fetchProducts();
      alert('¡Accesorio agregado exitosamente al catálogo!');
    } catch (error: any) {
      console.error('Error al guardar producto:', error);
      alert('Error al guardar: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      const { error } = await supabase
        .from('products')
        .update({
          name: editingProduct.name,
          description: editingProduct.description,
          price: Number(editingProduct.price),
          category: editingProduct.category,
          stock: Number(editingProduct.stock),
          image_url: editingProduct.image_url,
        })
        .eq('id', editingProduct.id);

      if (error) throw error;

      alert('¡Producto y stock actualizados correctamente!');
      setEditingProduct(null);
      fetchProducts();
    } catch (error: any) {
      console.error('Error al actualizar producto:', error);
      alert('Error al actualizar: ' + error.message);
    }
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm('¿Estás seguro de eliminar este producto del inventario?')) return;

    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      fetchProducts();
    } catch (error) {
      console.error('Error al eliminar:', error);
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-black text-amber-400 flex items-center justify-center font-sans">
        <p className="animate-pulse">Verificando credenciales de administración...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-10 font-sans relative">
      
      {/* Modal de Edición de Producto / Stock */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form onSubmit={handleUpdateProduct} className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl max-w-lg w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-amber-400 border-b border-zinc-800 pb-2">
              Editar Accesorio e Inventario: {editingProduct.name}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">Nombre del Producto</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-white outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Categoría</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-white outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="Iluminación">Iluminación</option>
                  <option value="Escapes">Escapes</option>
                  <option value="Rendimiento">Rendimiento</option>
                  <option value="Estética">Estética</option>
                  <option value="Audio">Audio</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-400 block mb-1">Precio ($ MXN)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-white outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1">Stock (Piezas)</label>
                  <input
                    type="number"
                    value={editingProduct.stock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                    className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-white outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">URL de la Imagen</label>
                <input
                  type="text"
                  value={editingProduct.image_url || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image_url: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-white outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Descripción</label>
                <textarea
                  rows={2}
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-white outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-zinc-800">
              <button
                type="submit"
                className="flex-1 bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
              >
                Guardar Cambios
              </button>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b border-zinc-800 pb-4 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-amber-400">PANEL DE ADMINISTRACIÓN</h1>
            <p className="text-zinc-400 text-sm">Gestión centralizada para Tuning Tech Pro Shop.</p>
          </div>
          <div className="flex items-center gap-3">
            <a 
              href="/" 
              className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
            >
              Ver Tienda ↗
            </a>
            <button
              onClick={handleLogout}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>

        <div className="flex gap-4 mb-6 border-b border-zinc-800 pb-2">
          <button
            onClick={() => setActiveTab('products')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              activeTab === 'products'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/10'
                : 'bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
          >
            📦 Gestión de Inventario ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/10'
                : 'bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
          >
            📋 Seguimiento de Órdenes ({orders.length})
          </button>
        </div>

        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl h-fit">
              <h2 className="text-lg font-bold mb-4 text-amber-400">Agregar Nuevo Accesorio</h2>
              
              <form onSubmit={handleAddProduct} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Nombre del Producto</label>
                  <input 
                    type="text" 
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ej. Escape Akrapovic de Carbono"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Categoría</label>
                  <select 
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  >
                    <option value="Iluminación">Iluminación</option>
                    <option value="Escapes">Escapes</option>
                    <option value="Rendimiento">Rendimiento</option>
                    <option value="Estética">Estética</option>
                    <option value="Audio">Audio</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">Precio ($ MXN)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      placeholder="4500"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">Stock</label>
                    <input 
                      type="number" 
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      placeholder="10"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">URL de la Imagen</label>
                  <input 
                    type="text" 
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="https://ejemplo.com/imagen.jpg"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Descripción</label>
                  <textarea 
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Detalles técnicos del accesorio..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 rounded-lg text-sm transition-colors shadow-lg shadow-amber-500/10 cursor-pointer"
                >
                  {loading ? 'Guardando...' : 'Publicar Producto'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl h-fit">
              <h2 className="text-lg font-bold mb-4 text-zinc-200">Inventario Actual ({products.length})</h2>

              {products.length === 0 ? (
                <p className="text-zinc-500 text-sm py-10 text-center">No hay productos registrados en el sistema.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-zinc-800 text-zinc-400 text-xs uppercase">
                      <tr>
                        <th className="pb-3">Producto</th>
                        <th className="pb-3">Categoría</th>
                        <th className="pb-3">Precio</th>
                        <th className="pb-3 text-center">Stock</th>
                        <th className="pb-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {products.map((item) => (
                        <tr key={item.id} className="hover:bg-zinc-900/40">
                          <td className="py-3 font-medium text-zinc-200">{item.name}</td>
                          <td className="py-3 text-amber-400/90 text-xs">{item.category}</td>
                          <td className="py-3 text-zinc-300 font-semibold">${Number(item.price).toLocaleString('es-MX')}</td>
                          <td className="py-3 text-center text-zinc-400 font-bold">{item.stock}</td>
                          <td className="py-3 text-right space-x-2">
                            <button 
                              onClick={() => setEditingProduct(item)}
                              className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-3 py-1 rounded text-xs font-medium border border-amber-500/20 transition-colors cursor-pointer"
                            >
                              Editar
                            </button>
                            <button 
                              onClick={() => handleDeleteProduct(item.id)}
                              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-1 rounded text-xs font-medium border border-red-500/20 transition-colors cursor-pointer"
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl">
            <h2 className="text-lg font-bold mb-4 text-amber-400">Órdenes de Clientes Recientes ({orders.length})</h2>

            {orders.length === 0 ? (
              <p className="text-zinc-500 text-sm py-10 text-center">No hay pedidos registrados todavía.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-zinc-800 text-zinc-400 text-xs uppercase">
                    <tr>
                      <th className="pb-3">Cliente</th>
                      <th className="pb-3">Contacto / Envío</th>
                      <th className="pb-3">Total</th>
                      <th className="pb-3">Pago</th>
                      <th className="pb-3">Estatus</th>
                      <th className="pb-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-zinc-900/40">
                        <td className="py-4">
                          <p className="font-bold text-white">{order.customer_name}</p>
                          <p className="text-xs text-zinc-400">{order.customer_email}</p>
                          <p className="text-xs text-zinc-500">{order.customer_phone}</p>
                        </td>
                        <td className="py-4 text-xs text-zinc-300 max-w-xs">
                          <p>{order.shipping_address}</p>
                        </td>
                        <td className="py-4 font-bold text-amber-400">
                          ${Number(order.total_amount).toLocaleString('es-MX')} MXN
                        </td>
                        <td className="py-4 text-xs text-zinc-400">
                          {order.payment_method}
                        </td>
                        <td className="py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            order.status === 'Pendiente' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            order.status === 'Enviado' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                            'bg-green-500/10 text-green-400 border border-green-500/20'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-4 text-right space-x-2">
                          <select
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                            className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-white focus:border-amber-500 focus:outline-none cursor-pointer"
                          >
                            <option value="Pendiente">Pendiente</option>
                            <option value="Enviado">Enviado</option>
                            <option value="Completado">Completado</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}