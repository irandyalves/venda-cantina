import React, { useEffect, useState } from 'react';
import { authService } from '../services/auth';
import { storageService } from '../services/storage';

// Pede login Google enquanto o banco em nuvem estiver ligado. Cada aparelho entra uma vez só.
export default function CloudLoginGate() {
  const [state, setState] = useState(() => storageService.accessState);
  const [enabled, setEnabled] = useState(() => storageService.isFirebaseEnabled());
  const [error, setError] = useState('');

  useEffect(() => {
    const onAccess = (e) => setState(e.detail);
    const onEnabled = (e) => setEnabled(!!e.detail);
    window.addEventListener('cantina_access_changed', onAccess);
    window.addEventListener('cantina_firebase_enabled_changed', onEnabled);
    setState(storageService.accessState);
    return () => {
      window.removeEventListener('cantina_access_changed', onAccess);
      window.removeEventListener('cantina_firebase_enabled_changed', onEnabled);
    };
  }, []);

  if (!enabled || !state || state === 'ok') return null;

  const entrar = async () => {
    setError('');
    try {
      await authService.loginWithGoogle();
    } catch (err) {
      if (err?.code !== 'auth/popup-closed-by-user') setError(err?.message || 'Não foi possível entrar.');
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950/95 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-700 rounded-2xl p-6 text-center">
        <h1 className="text-xl font-bold text-white mb-2">Cantina Express</h1>
        <p className="text-sm text-slate-300 mb-5">
          {state === 'negado'
            ? 'Esta conta não está liberada. Peça ao administrador para cadastrar seu e-mail ou entre com outra conta.'
            : 'Entre com sua conta Google para usar o sistema neste aparelho.'}
        </p>
        <button type="button" onClick={entrar} className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold">
          Entrar com Google
        </button>
        {error && <p role="alert" className="mt-4 text-sm text-rose-300">{error}</p>}
      </div>
    </div>
  );
}
