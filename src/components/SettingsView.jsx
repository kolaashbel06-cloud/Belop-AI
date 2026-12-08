import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Layers,
  Sliders,
  Bell,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { requestPushPermissionAndToken, isFirebaseConfigured } from '../lib/firebase';
import { supabase } from '../lib/supabase';

export default function SettingsView({
  temperature,
  setTemperature,
  onClearAllChats,
  user,
  pushEnabled,
  onPushTokenSaved,
}) {
  const { themeMode, setThemeMode, palette } = useTheme();
  const [pushStatus, setPushStatus] = useState('');
  const [pushError, setPushError] = useState('');
  const [loadingPush, setLoadingPush] = useState(false);

  const handleEnablePush = async () => {
    setPushError('');
    setPushStatus('');
    setLoadingPush(true);
    try {
      const token = await requestPushPermissionAndToken();
      if (user && supabase) {
        await supabase
          .from('profiles')
          .update({ fcm_token: token, push_enabled: true })
          .eq('id', user.id);
      }
      onPushTokenSaved?.(token);
      setPushStatus('Notifications push activées sur cet appareil.');
    } catch (err) {
      setPushError(err.message || 'Impossible d’activer les notifications push.');
    } finally {
      setLoadingPush(false);
    }
  };

  const modes = [
    {
      id: 'light',
      label: 'Clair',
      desc: 'Fond blanc pur & accents BELOP',
      icon: Sun,
    },
    {
      id: 'dark',
      label: 'Sombre',
      desc: 'Fond noir profond & contrastes nets',
      icon: Moon,
    },
    {
      id: 'mix',
      label: 'Mix',
      desc: 'Barre sombre BELOP + espace clair',
      icon: Layers,
    },
  ];

  return (
    <div className={`h-full overflow-y-auto p-6 md:p-10 ${palette.appBg}`}>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Paramètres BELOP</h1>
          <p className={`text-sm mt-1 ${palette.textMuted}`}>
            Personnalisez l’apparence, le comportement de l’IA et vos notifications.
          </p>
        </div>

        {/* Apparence : Clair / Sombre / Mix */}
        <div className={`p-6 rounded-2xl border space-y-4 ${palette.surface}`}>
          <h2 className="font-semibold text-base">Mode d’affichage</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {modes.map((m) => {
              const Icon = m.icon;
              const active = themeMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setThemeMode(m.id)}
                  className={`p-4 rounded-2xl border text-left transition ${
                    active ? 'ring-2 ring-[#2962FF]' : palette.surfaceHover
                  } ${palette.inputBg}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Icon size={18} className="text-[#2962FF]" />
                    {active && <CheckCircle2 size={15} className="text-[#2962FF]" />}
                  </div>
                  <div className="font-semibold text-sm">{m.label}</div>
                  <div className={`text-xs mt-0.5 ${palette.textMuted}`}>{m.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Température */}
        <div className={`p-6 rounded-2xl border space-y-3 ${palette.surface}`}>
          <h2 className="font-semibold text-base flex items-center gap-2">
            <Sliders size={18} className="text-[#2962FF]" /> Créativité (Température) : {temperature}
          </h2>
          <input
            type="range"
            min="0"
            max="1.5"
            step="0.1"
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-full accent-[#2962FF]"
          />
          <div className={`flex justify-between text-xs ${palette.textMuted}`}>
            <span>0.0 (Précis)</span>
            <span>0.7 (Équilibré)</span>
            <span>1.5 (Créatif)</span>
          </div>
        </div>

        {/* Notifications Push Firebase */}
        <div className={`p-6 rounded-2xl border space-y-3 ${palette.surface}`}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-base flex items-center gap-2">
              <Bell size={18} className="text-[#2962FF]" /> Notifications Push (Firebase)
            </h2>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#2962FF]/10 text-[#2962FF]">
              {pushEnabled ? 'Actif' : 'Non activé'}
            </span>
          </div>
          <p className={`text-xs ${palette.textMuted}`}>
            Recevez les alertes et messages importants envoyés depuis l’espace d’administration BELOP.
          </p>
          {!isFirebaseConfigured && (
            <p className="text-xs text-amber-500">
              Variables Firebase non définies dans l’environnement : ajoutez VITE_FIREBASE_* dans vos secrets.
            </p>
          )}
          {pushStatus && (
            <p className="text-xs text-emerald-500 flex items-center gap-1.5">
              <CheckCircle2 size={14} /> {pushStatus}
            </p>
          )}
          {pushError && (
            <p className="text-xs text-red-500 flex items-center gap-1.5">
              <AlertCircle size={14} /> {pushError}
            </p>
          )}
          <button
            type="button"
            onClick={handleEnablePush}
            disabled={loadingPush}
            className="belop-accent-btn px-4 py-2 rounded-xl text-xs font-semibold"
          >
            {loadingPush ? 'Activation...' : 'Activer les notifications push'}
          </button>
        </div>

        {/* Effacer historique */}
        <div className={`p-6 rounded-2xl border flex items-center justify-between ${palette.surface}`}>
          <div>
            <h3 className="font-semibold text-sm">Effacer l’historique des discussions</h3>
            <p className={`text-xs ${palette.textMuted}`}>Supprime les conversations affichées.</p>
          </div>
          <button
            type="button"
            onClick={onClearAllChats}
            className="px-4 py-2 rounded-xl border border-red-500/30 bg-red-500/10 text-red-500 hover:bg-red-500/20 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Trash2 size={14} /> Effacer
          </button>
        </div>
      </div>
    </div>
  );
}
