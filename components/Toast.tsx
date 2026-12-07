'use client';

interface ToastProps {
  message: string | null;
  type?: 'success' | 'info' | 'error';
}

export default function Toast({ message, type = 'success' }: ToastProps) {
  if (!message) return null;

  const bgColors = {
    success: 'bg-zinc-900 border-amber-500/50 text-amber-400 shadow-amber-500/10',
    info: 'bg-zinc-900 border-zinc-700 text-white shadow-zinc-500/10',
    error: 'bg-zinc-900 border-red-500/50 text-red-400 shadow-red-500/10',
  };

  const icons = {
    success: '⚡',
    info: 'ℹ️',
    error: '⚠️',
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce duration-300">
      <div
        className={`flex items-center gap-3 border px-5 py-3.5 rounded-2xl shadow-2xl backdrop-blur-md text-xs font-bold ${bgColors[type]}`}
      >
        <span className="text-sm">{icons[type]}</span>
        <span>{message}</span>
      </div>
    </div>
  );
}