'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function ClientAuthPage() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const toggleAuthMode = () => {
    setIsRegistering(!isRegistering);
    setEmail('');
    setPassword('');
    setFullName('');
    setPhone('');
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isRegistering) {
        // 1. Registrar usuario en Supabase Auth
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        // 2. Insertar o actualizar el perfil en la tabla pública 'profiles'
        if (data.user) {
          const { error: profileError } = await supabase.from('profiles').upsert([
            {
              id: data.user.id,
              full_name: fullName || 'Cliente Tuning',
              email: email,
              phone: phone || 'Sin teléfono',
            },
          ]);

          if (profileError) {
            console.error('Error detallado en profiles:', profileError.message);
            alert('Aviso de perfil: ' + profileError.message);
          }
        }

        alert('¡Cuenta creada con éxito! Ahora inicia sesión con tus datos.');
        setEmail('');
        setPassword('');
        setFullName('');
        setPhone('');
        setIsRegistering(false);
      } else {
        // 3. Iniciar sesión
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        alert('¡Bienvenido de vuelta a Tuning Tech Pro Shop!');
        router.push('/');
      }
    } catch (error: any) {
      console.error('Error de autenticación:', error);
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 font-sans">
      <div className="bg-zinc-900/60 border border-zinc-800 p-8 rounded-2xl max-w-md w-full space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-black text-amber-400">
            {isRegistering ? 'REGISTRO DE CLIENTE' : 'INICIAR SESIÓN'}
          </h1>
          <p className="text-zinc-400 text-xs">Tuning Tech Pro Shop - Accede a tu Wishlist</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {isRegistering && (
            <>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Tu Nombre"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Teléfono</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="722 000 0000"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Correo Electrónico</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tucorreo@ejemplo.com"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Contraseña (Mínimo 6 caracteres)</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3 rounded-lg text-sm transition-colors shadow-lg shadow-amber-500/10 cursor-pointer mt-2"
          >
            {loading ? 'Procesando...' : isRegistering ? 'Crear Cuenta' : 'Entrar a la Tienda'}
          </button>
        </form>

        <div className="text-center pt-2 space-y-2">
          <button
            type="button"
            onClick={toggleAuthMode}
            className="text-amber-400 hover:underline text-xs block w-full bg-transparent border-0 cursor-pointer"
          >
            {isRegistering ? '¿Ya tienes cuenta? Inicia sesión' : '¿Nuevo cliente? Regístrate aquí'}
          </button>

          <a href="/" className="text-zinc-500 hover:text-amber-400 text-xs transition-colors block">
            ← Regresar a la Tienda Principal
          </a>
        </div>
      </div>
    </div>
  );
}