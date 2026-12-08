import React, { useState } from 'react';
import { Mail, Lock, User, LogIn, UserPlus, Sparkles, AlertCircle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';

export default function AuthModal({ onClose, onGuestContinue }) {
  const { palette } = useTheme();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleGoogleLogin = async () => {
    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase n’est pas encore configuré (VITE_SUPABASE_URL / ANON_KEY).');
      return;
    }
    setError('');
    setLoading(true);
    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (oauthErr) {
      setError(oauthErr.message);
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase n’est pas configuré.');
      return;
    }
    setError('');
    setInfo('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
        onClose?.();
      } else {
        const { error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() || email.split('@')[0] },
            emailRedirectTo: window.location.origin,
          },
        });
        if (signUpErr) throw signUpErr;
        setInfo('Compte créé ! Vérifiez votre boîte mail si la confirmation est activée.');
      }
    } catch (err) {
      setError(err.message || 'Erreur d’authentification.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      <div
        className={`w-full max-w-md rounded-3xl border p-6 sm:p-8 shadow-2xl ${palette.surface}`}
      >
        <div className="flex flex-col items-center text-center mb-6">
          <img
            src="/belop-icon.png"
            alt="BELOP"
            className="w-16 h-16 rounded-2xl object-cover shadow-lg mb-3"
          />
          <h2 className="text-2xl font-bold tracking-tight">BELOP</h2>
          <p className={`text-sm mt-1 ${palette.textMuted}`}>
            {mode === 'login'
              ? 'Connectez-vous pour synchroniser vos discussions et réglages.'
              : 'Créez votre compte BELOP en quelques secondes.'}
          </p>
        </div>

        {/* Bouton Google OAuth */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className={`w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border font-medium text-sm transition mb-4 ${palette.inputBg} ${palette.surfaceHover}`}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.54-1.14 2.85-2.4 3.72v3.05h3.88c2.27-2.09 3.765-5.17 3.765-9.97z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
            />
          </svg>
          <span>Continuer avec Google</span>
        </button>

        <div className="relative my-4 flex items-center justify-center">
          <div className={`w-full border-t ${palette.border}`} />
          <span className={`px-3 text-xs uppercase ${palette.textMuted} bg-inherit`}>ou</span>
          <div className={`w-full border-t ${palette.border}`} />
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div className="relative">
              <User size={16} className={`absolute left-3.5 top-3 ${palette.textMuted}`} />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nom complet"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:border-[#2962FF] ${palette.inputBg}`}
              />
            </div>
          )}

          <div className="relative">
            <Mail size={16} className={`absolute left-3.5 top-3 ${palette.textMuted}`} />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Adresse email"
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:border-[#2962FF] ${palette.inputBg}`}
            />
          </div>

          <div className="relative">
            <Lock size={16} className={`absolute left-3.5 top-3 ${palette.textMuted}`} />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mot de passe (min. 6 caractères)"
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:border-[#2962FF] ${palette.inputBg}`}
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full belop-accent-btn py-2.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2"
          >
            {mode === 'login' ? <LogIn size={16} /> : <UserPlus size={16} />}
            <span>{loading ? 'Traitement...' : mode === 'login' ? 'Se connecter' : 'Créer un compte'}</span>
          </button>
        </form>

        <div className="mt-5 flex flex-col items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
              setInfo('');
            }}
            className="font-medium text-[#2962FF] hover:underline"
          >
            {mode === 'login'
              ? 'Pas encore de compte ? S’inscrire'
              : 'Déjà un compte ? Se connecter'}
          </button>

          {onGuestContinue && (
            <button
              type="button"
              onClick={onGuestContinue}
              className={`mt-1 flex items-center gap-1 ${palette.textMuted} hover:underline`}
            >
              <Sparkles size={12} /> Continuer en mode local sans compte
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
