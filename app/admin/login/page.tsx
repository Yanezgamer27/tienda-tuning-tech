'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function AdminAuthPage() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secretPin, setSecretPin] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const MASTER_ADMIN_PIN = '777777'; 

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isRegistering) {
        if (secretPin !== MASTER_ADMIN_PIN) {
          alert('Clave de seguridad de 6 dígitos incorrecta.');
          setLoading(false);
          return;
        }

        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) throw signUpError;

        const { error: adminInsertError } = await supabase
          .from('admins')
          .insert([{ username, email }]);

        if (adminInsertError) throw adminInsertError;

        alert('¡Administrador registrado exitosamente! Ya puedes iniciar sesión.');
        setIsRegistering(false);
        setSecretPin('');
        setUsername('');
      } else {
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (authError) throw authError;

        const userEmail = authData.user?.email;

        const { data: adminData, error: adminError } = await supabase
          .from('admins')
          .select('*')
          .eq('email', userEmail)
          .single();

        if (adminError || !adminData) {
          await supabase.auth.signOut();
          alert('Acceso denegado: Esta cuenta no tiene privilegios de administrador.');
          setLoading(false);
          return;
        }

        alert('¡Bienvenido al panel de administración!');
        router.push('/admin');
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
            {isRegistering ? 'REGISTRO DE ADMIN' : 'ACCESO ADMIN'}
          </h1>
          <p className="text-zinc-400 text-xs">Tuning Tech Pro Shop - Área Restringida</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {isRegistering && (
            <>
              <div>
                <label className="block text-xs font-medium text-amber-400 mb-1">
                  Clave de Seguridad (PIN de 6 dígitos)
                </label>
                <input
                  type="password"
                  maxLength={6}
                  required
                  value={secretPin}
                  onChange={(e) => setSecretPin(e.target.value)}
                  placeholder="••••••"
                  className="w-full bg-zinc-950 border border-amber-500/50 rounded-lg p-2.5 text-center tracking-widest text-lg text-amber-400 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Nombre de Usuario</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Tu Nombre"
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
              placeholder="admin@tuningtech.com"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Contraseña</label>
            <input
              type="password"
              required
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
            {loading ? 'Procesando...' : isRegistering ? 'Registrar Cuenta Admin' : 'Entrar al Panel'}
          </button>
        </form>

        <div className="text-center pt-2 space-y-2">
          <button
            type="button"
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-amber-400 hover:underline text-xs block w-full bg-transparent border-0 cursor-pointer"
          >
            {isRegistering ? '¿Ya tienes cuenta? Inicia sesión aquí' : '¿Nuevo administrador? Regístrate con PIN'}
          </button>

          <a href="/" className="text-zinc-500 hover:text-amber-400 text-xs transition-colors block">
            ← Regresar a la Tienda Principal
          </a>
        </div>
      </div>
    </div>
  );
}