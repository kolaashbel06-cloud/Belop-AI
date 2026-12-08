import React, { useState, useEffect } from 'react';
import {
  Key,
  Users,
  Send,
  Ban,
  CheckCircle,
  Save,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { BELOP_MODELS, DEFAULT_BELOP_GEMINI_KEY } from '../services/geminiService';
import { useTheme } from '../context/ThemeContext';

export default function AdminView({
  currentUserEmail,
  geminiApiKey,
  onUpdateGeminiKey,
  defaultModel,
  onUpdateDefaultModel,
}) {
  const { palette } = useTheme();
  const isAuthorizedAdmin = currentUserEmail?.toLowerCase() === 'belopcode@gmail.com';

  const [keyInput, setKeyInput] = useState(geminiApiKey || DEFAULT_BELOP_GEMINI_KEY);
  const [modelInput, setModelInput] = useState(defaultModel || 'gemini-3.8-flash');
  const [savingConfig, setSavingConfig] = useState(false);
  const [configMsg, setConfigMsg] = useState('');

  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [pushTitle, setPushTitle] = useState('');
  const [pushBody, setPushBody] = useState('');
  const [pushTargetType, setPushTargetType] = useState('all'); // 'all' | 'single'
  const [pushTargetUserId, setPushTargetUserId] = useState('');
  const [sendingPush, setSendingPush] = useState(false);
  const [pushFeedback, setPushFeedback] = useState('');

  useEffect(() => {
    setKeyInput(geminiApiKey || DEFAULT_BELOP_GEMINI_KEY);
  }, [geminiApiKey]);

  const fetchUsers = async () => {
    if (!isSupabaseConfigured || !supabase || !isAuthorizedAdmin) return;
    setLoadingUsers(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, is_blocked, fcm_token, created_at')
      .order('created_at', { ascending: false });
    if (!error && data) {
      setUsers(data);
      if (data.length > 0 && !pushTargetUserId) {
        setPushTargetUserId(data[0].id);
      }
    }
    setLoadingUsers(false);
  };

  useEffect(() => {
    fetchUsers();
  }, [isAuthorizedAdmin]);

  if (!isAuthorizedAdmin) {
    return (
      <div className={`h-full flex items-center justify-center p-6 ${palette.appBg}`}>
        <div className={`p-8 rounded-2xl border text-center max-w-md ${palette.surface}`}>
          <p className="font-semibold">Accès refusé</p>
          <p className={`text-xs mt-1 ${palette.textMuted}`}>
            Cet espace est strictement réservé à belopcode@gmail.com.
          </p>
        </div>
      </div>
    );
  }

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setSavingConfig(true);
    setConfigMsg('');
    try {
      if (isSupabaseConfigured && supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        const { error } = await supabase
          .from('app_config')
          .upsert({
            id: 'global',
            gemini_api_key: keyInput.trim(),
            default_model: modelInput,
            updated_by: user?.id || null,
            updated_at: new Date().toISOString(),
          });
        if (error) throw error;
      }
      onUpdateGeminiKey(keyInput.trim());
      onUpdateDefaultModel(modelInput);
      setConfigMsg('Clé API Gemini et configuration enregistrées avec succès.');
    } catch (err) {
      setConfigMsg(err.message || 'Erreur lors de la sauvegarde.');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleToggleBlock = async (targetUser) => {
    if (targetUser.email?.toLowerCase() === 'belopcode@gmail.com') return;
    const nextBlocked = !targetUser.is_blocked;
    setUsers((prev) =>
      prev.map((u) => (u.id === targetUser.id ? { ...u, is_blocked: nextBlocked } : u))
    );
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('profiles')
        .update({ is_blocked: nextBlocked, updated_at: new Date().toISOString() })
        .eq('id', targetUser.id);
    }
  };

  const handleSendPush = async (e) => {
    e.preventDefault();
    if (!pushTitle.trim() || !pushBody.trim()) return;
    setSendingPush(true);
    setPushFeedback('');

    try {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase non configuré pour l’envoi de notifications push.');
      }
      const { data, error } = await supabase.functions.invoke('send-push', {
        body: {
          title: pushTitle.trim(),
          body: pushBody.trim(),
          targetType: pushTargetType,
          targetUserId: pushTargetType === 'single' ? pushTargetUserId : null,
        },
      });
      if (error) throw error;
      setPushFeedback(
        `Notification traitée (${data?.sentCount ?? 0} push envoyée(s) via Firebase FCM).`
      );
      setPushTitle('');
      setPushBody('');
    } catch (err) {
      setPushFeedback(err.message || 'Erreur lors de l’envoi push.');
    } finally {
      setSendingPush(false);
    }
  };

  return (
    <div className={`h-full overflow-y-auto p-6 md:p-10 ${palette.appBg}`}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <ShieldCheck className="text-[#2962FF]" /> Administration BELOP
            </h1>
            <p className={`text-sm mt-1 ${palette.textMuted}`}>
              Compte administrateur : <strong>belopcode@gmail.com</strong>
            </p>
          </div>
          <button
            onClick={fetchUsers}
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${palette.surface} ${palette.surfaceHover}`}
          >
            <RefreshCw size={14} className={loadingUsers ? 'animate-spin' : ''} /> Actualiser
          </button>
        </div>

        {/* 1. Gestion & Remplacement de la Clé API Gemini */}
        <form onSubmit={handleSaveConfig} className={`p-6 rounded-2xl border space-y-4 ${palette.surface}`}>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Key size={18} className="text-[#2962FF]" /> Clé API Gemini & Modèle par défaut
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className={`block text-xs font-medium mb-1.5 ${palette.textMuted}`}>
                Clé API Gemini active (stockée et remplaçable)
              </label>
              <input
                type="text"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-[#2962FF] ${palette.inputBg}`}
              />
            </div>
            <div>
              <label className={`block text-xs font-medium mb-1.5 ${palette.textMuted}`}>
                Modèle par défaut
              </label>
              <select
                value={modelInput}
                onChange={(e) => setModelInput(e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2962FF] ${palette.inputBg}`}
              >
                {BELOP_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="submit"
              disabled={savingConfig}
              className="belop-accent-btn px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2"
            >
              <Save size={16} /> {savingConfig ? 'Enregistrement...' : 'Sauvegarder la clé'}
            </button>
            {configMsg && <span className="text-xs font-medium text-[#2962FF]">{configMsg}</span>}
          </div>
        </form>

        {/* 2. Notifications Push (Firebase / Google Cloud Console) */}
        <form onSubmit={handleSendPush} className={`p-6 rounded-2xl border space-y-4 ${palette.surface}`}>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Send size={18} className="text-[#2962FF]" /> Envoyer une Notification Push (Firebase FCM)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={pushTitle}
              onChange={(e) => setPushTitle(e.target.value)}
              placeholder="Titre de la notification"
              className={`rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2962FF] ${palette.inputBg}`}
            />

            <div className="flex gap-2">
              <select
                value={pushTargetType}
                onChange={(e) => setPushTargetType(e.target.value)}
                className={`rounded-xl border px-3 py-2.5 text-sm focus:outline-none ${palette.inputBg}`}
              >
                <option value="all">Tous les utilisateurs</option>
                <option value="single">Utilisateur précis</option>
              </select>

              {pushTargetType === 'single' && (
                <select
                  value={pushTargetUserId}
                  onChange={(e) => setPushTargetUserId(e.target.value)}
                  className={`flex-1 rounded-xl border px-3 py-2.5 text-sm focus:outline-none ${palette.inputBg}`}
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.email}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <textarea
            rows={2}
            required
            value={pushBody}
            onChange={(e) => setPushBody(e.target.value)}
            placeholder="Contenu de la notification push..."
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2962FF] ${palette.inputBg}`}
          />

          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="submit"
              disabled={sendingPush}
              className="belop-accent-btn px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2"
            >
              <Send size={15} /> {sendingPush ? 'Envoi...' : 'Envoyer la notification'}
            </button>
            {pushFeedback && <span className="text-xs font-medium text-[#2962FF]">{pushFeedback}</span>}
          </div>
        </form>

        {/* 3. Liste & Blocage des Utilisateurs */}
        <div className={`p-6 rounded-2xl border space-y-4 ${palette.surface}`}>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Users size={18} className="text-[#2962FF]" /> Utilisateurs ({users.length})
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className={`border-b text-xs uppercase ${palette.border} ${palette.textMuted}`}>
                  <th className="py-3 pr-4">Utilisateur</th>
                  <th className="py-3 px-4">Rôle</th>
                  <th className="py-3 px-4">Push FCM</th>
                  <th className="py-3 px-4">Statut</th>
                  <th className="py-3 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isMainAdmin = u.email?.toLowerCase() === 'belopcode@gmail.com';
                  return (
                    <tr key={u.id} className={`border-b last:border-none ${palette.border}`}>
                      <td className="py-3 pr-4">
                        <div className="font-medium">{u.full_name || 'Utilisateur'}</div>
                        <div className={`text-xs ${palette.textMuted}`}>{u.email}</div>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold uppercase">{u.role}</td>
                      <td className="py-3 px-4 text-xs">
                        {u.fcm_token ? 'Enregistré' : '—'}
                      </td>
                      <td className="py-3 px-4">
                        {u.is_blocked ? (
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-red-500/15 text-red-500">
                            Bloqué
                          </span>
                        ) : (
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500">
                            Actif
                          </span>
                        )}
                      </td>
                      <td className="py-3 pl-4 text-right">
                        {!isMainAdmin && (
                          <button
                            onClick={() => handleToggleBlock(u)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition ${
                              u.is_blocked
                                ? 'border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10'
                                : 'border-red-500/30 text-red-500 hover:bg-red-500/10'
                            }`}
                          >
                            {u.is_blocked ? (
                              <>
                                <CheckCircle size={13} /> Débloquer
                              </>
                            ) : (
                              <>
                                <Ban size={13} /> Bloquer
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5} className={`py-6 text-center text-xs ${palette.textMuted}`}>
                      Aucun profil chargé depuis Supabase.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
