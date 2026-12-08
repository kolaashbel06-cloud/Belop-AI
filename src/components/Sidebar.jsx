import React from 'react';
import {
  MessageSquarePlus,
  MessageSquare,
  Bot,
  Sparkles,
  Settings,
  ShieldCheck,
  Trash2,
  PanelLeftClose,
  PanelLeftOpen,
  LogIn,
  LogOut,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Sidebar({
  activePage,
  setActivePage,
  conversations,
  currentChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  isOpen,
  setIsOpen,
  user,
  isAdmin,
  onOpenAuth,
  onLogout,
}) {
  const { palette } = useTheme();

  const navItems = [
    { id: 'chat', label: 'Discussion', icon: MessageSquare },
    { id: 'agents', label: 'Agents IA', icon: Bot },
    { id: 'prompts', label: 'Prompts', icon: Sparkles },
    { id: 'settings', label: 'Paramètres', icon: Settings },
  ];

  if (isAdmin) {
    navItems.push({ id: 'admin', label: 'Admin BELOP', icon: ShieldCheck });
  }

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-30 flex flex-col border-r transition-all duration-200 ${
          palette.sidebarBg
        } ${isOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full md:w-[68px] md:translate-x-0'} overflow-hidden`}
      >
        {/* Header Sidebar avec Icône BELOP */}
        <div
          className={`flex items-center justify-between h-14 px-3 border-b shrink-0 ${
            palette.isDarkSidebar ? 'border-white/10' : 'border-zinc-200'
          }`}
        >
          {isOpen && (
            <div className="flex items-center gap-2.5 font-bold tracking-tight text-base">
              <img
                src="/belop-icon.png"
                alt="BELOP"
                className="w-8 h-8 rounded-xl object-cover shrink-0"
              />
              <span>BELOP</span>
            </div>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg opacity-75 hover:opacity-100 hover:bg-white/10 transition mx-auto md:mx-0"
            title={isOpen ? 'Réduire' : 'Agrandir'}
          >
            {isOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
          </button>
        </div>

        {/* Bouton Nouvelle Discussion */}
        <div className="p-3 shrink-0">
          <button
            onClick={() => {
              onNewChat();
              setActivePage('chat');
            }}
            className={`w-full belop-accent-btn font-semibold py-2.5 px-3 rounded-xl flex items-center gap-2 text-sm ${
              !isOpen && 'justify-center px-0'
            }`}
          >
            <MessageSquarePlus size={18} />
            {isOpen && <span>Nouvelle discussion</span>}
          </button>
        </div>

        {/* Navigation multi-pages */}
        <nav className="px-2 space-y-1 shrink-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'belop-accent-btn'
                    : palette.isDarkSidebar
                    ? 'text-zinc-300 hover:bg-white/10 hover:text-white'
                    : 'text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900'
                } ${!isOpen && 'justify-center px-0'}`}
              >
                <Icon size={18} />
                {isOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Historique */}
        {isOpen && (
          <div className="flex-1 overflow-y-auto mt-4 px-3 pb-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider opacity-60 px-2 mb-2">
              Discussions
            </div>
            {conversations.length === 0 ? (
              <p className="text-xs opacity-50 px-2">Aucune discussion enregistrée</p>
            ) : (
              <div className="space-y-1">
                {conversations.map((chat) => {
                  const selected = currentChatId === chat.id && activePage === 'chat';
                  return (
                    <div
                      key={chat.id}
                      onClick={() => {
                        onSelectChat(chat.id);
                        setActivePage('chat');
                      }}
                      className={`group flex items-center justify-between px-2.5 py-2 rounded-xl text-sm cursor-pointer transition ${
                        selected
                          ? palette.isDarkSidebar
                            ? 'bg-white/15 font-medium'
                            : 'bg-zinc-200 font-medium'
                          : palette.isDarkSidebar
                          ? 'opacity-80 hover:opacity-100 hover:bg-white/5'
                          : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900'
                      }`}
                    >
                      <span className="truncate pr-2">{chat.title || 'Discussion'}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteChat(chat.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 hover:text-red-500 p-1 rounded transition"
                        title="Supprimer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Pied de Sidebar : Compte utilisateur */}
        {isOpen && (
          <div
            className={`p-3 border-t shrink-0 ${
              palette.isDarkSidebar ? 'border-white/10' : 'border-zinc-200'
            }`}
          >
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">
                    {user.user_metadata?.full_name || user.email}
                  </p>
                  <p className="text-[11px] opacity-60 truncate">{user.email}</p>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 rounded-lg hover:bg-red-500/15 text-red-500 transition shrink-0"
                  title="Déconnexion"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition ${
                  palette.isDarkSidebar
                    ? 'border-white/15 hover:bg-white/10'
                    : 'border-zinc-300 hover:bg-zinc-100'
                }`}
              >
                <LogIn size={15} /> Connexion / Google
              </button>
            )}
          </div>
        )}
      </aside>
    </>
  );
}
