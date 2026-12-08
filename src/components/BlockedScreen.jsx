import React from 'react';
import { ShieldAlert, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function BlockedScreen({ email, onLogout }) {
  const { palette } = useTheme();

  return (
    <div className={`h-screen w-screen flex items-center justify-center p-6 ${palette.appBg}`}>
      <div className={`max-w-md w-full rounded-3xl border p-8 text-center space-y-5 ${palette.surface}`}>
        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/15 text-red-500 flex items-center justify-center">
          <ShieldAlert size={28} />
        </div>
        <h1 className="text-xl font-bold">Accès suspendu</h1>
        <p className={`text-sm leading-relaxed ${palette.textMuted}`}>
          Le compte <strong className="text-current">{email}</strong> a été temporairement bloqué par
          l’administration BELOP.
        </p>
        <button
          onClick={onLogout}
          className="w-full belop-accent-btn py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
        >
          <LogOut size={16} /> Se déconnecter
        </button>
      </div>
    </div>
  );
}
