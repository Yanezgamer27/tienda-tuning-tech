'use client';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image_url: string;
}

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}

export default function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  if (!product) return null;

  const stockValue = Number(product.stock ?? 10);
  const isOutOfStock = stockValue <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors cursor-pointer z-20"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="relative aspect-square bg-zinc-950">
            <img
              src={product.image_url || 'https://via.placeholder.com/400'}
              alt={product.name}
              className={`object-cover w-full h-full ${isOutOfStock ? 'opacity-40 grayscale' : ''}`}
            />
            <span className="absolute top-3 left-3 bg-black/70 backdrop-blur-md border border-zinc-800 text-amber-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider z-10">
              {product.category}
            </span>

            {isOutOfStock && (
              <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                <span className="bg-red-600 text-white font-black text-sm tracking-widest px-4 py-2 rounded-xl shadow-2xl border-2 border-red-400 rotate-[-12deg] uppercase">
                  SOLD OUT
                </span>
              </div>
            )}
          </div>

          <div className="p-6 md:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <h3 className="text-xl font-black text-white">{product.name}</h3>
              <p className="text-amber-400 text-2xl font-black">
                ${Number(product.price).toLocaleString('es-MX')} <span className="text-xs text-zinc-500 font-normal">MXN</span>
              </p>
              <p className="text-zinc-400 text-xs leading-relaxed">
                {product.description || 'Accesorio de alta gama para optimización y alto rendimiento automotriz.'}
              </p>
              
              <div className="pt-2 text-[11px] text-zinc-500 space-y-1">
                <p>
                  📦 Disponibilidad en Taller:{' '}
                  <strong className={isOutOfStock ? 'text-red-400' : 'text-zinc-300'}>
                    {isOutOfStock ? 'Agotado (0 pzas)' : `En Stock (${stockValue} pzas)`}
                  </strong>
                </p>
                <p>🛠️ Envío e Instalación: <strong className="text-zinc-300">Disponible con Cotizador</strong></p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-zinc-800">
              <button
                onClick={() => {
                  if (isOutOfStock) return;
                  onAddToCart(product);
                  onClose();
                }}
                disabled={isOutOfStock}
                className={`w-full font-bold py-3.5 rounded-xl text-xs transition-colors shadow-lg ${
                  isOutOfStock
                    ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                    : 'bg-amber-500 hover:bg-amber-400 text-black shadow-amber-500/10 cursor-pointer'
                }`}
              >
                {isOutOfStock ? '🔴 Sin Stock Disponible' : '🛒 Agregar al Carrito'}
              </button>
              
              <button
                onClick={onClose}
                className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
              >
                Seguir Explorando
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}