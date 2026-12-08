import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatView from './components/ChatView';
import AgentsView from './components/AgentsView';
import PromptsView from './components/PromptsView';
import SettingsView from './components/SettingsView';
import AdminView from './components/AdminView';
import AuthModal from './components/AuthModal';
import BlockedScreen from './components/BlockedScreen';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { subscribeForegroundPush } from './lib/firebase';
import { DEFAULT_BELOP_GEMINI_KEY } from './services/geminiService';

const DEFAULT_AGENTS = [
  {
    id: 'general',
    name: 'BELOP Général',
    role: 'Polyvalent & Structuré',
    systemPrompt:
      'Tu es BELOP, un assistant IA expert, clair, rigoureux et utile. Réponds en français sauf demande contraire.',
  },
  {
    id: 'coder',
    name: 'BELOP Développeur',
    role: 'Architecture & Code',
    systemPrompt:
      'Tu es un ingénieur logiciel senior au sein de BELOP. Fournis un code propre, sécurisé et directement exploitable.',
  },
  {
    id: 'strategist',
    name: 'BELOP Stratège',
    role: 'Produit & Rédaction',
    systemPrompt:
      'Tu es un stratège produit et rédacteur expert. Structure tes réponses avec clarté et impact.',
  },
];

export default function App() {
  const [activePage, setActivePage] = useState('chat');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);

  const [geminiApiKey, setGeminiApiKey] = useState(
    () => localStorage.getItem('belop_gemini_key') || DEFAULT_BELOP_GEMINI_KEY
  );
  const [selectedModel, setSelectedModel] = useState(
    () => localStorage.getItem('belop_model') || 'gemini-3.8-flash'
  );
  const [temperature, setTemperature] = useState(() => {
    const saved = localStorage.getItem('belop_temp');
    return saved ? parseFloat(saved) : 0.7;
  });

  const [agents, setAgents] = useState(() => {
    const saved = localStorage.getItem('belop_agents');
    return saved ? JSON.parse(saved) : DEFAULT_AGENTS;
  });
  const [activeAgentId, setActiveAgentId] = useState('general');

  const [conversations, setConversations] = useState(() => {
    const saved = localStorage.getItem('belop_chats');
    return saved ? JSON.parse(saved) : [];
  });
  const [currentChatId, setCurrentChatId] = useState(null);
  const [fcmToken, setFcmToken] = useState(() => localStorage.getItem('belop_fcm_token') || '');

  const user = session?.user || null;
  const userEmail = user?.email || '';
  const isAdmin = userEmail.toLowerCase() === 'belopcode@gmail.com';
  const isBlocked = Boolean(profile?.is_blocked);

  useEffect(() => {
    localStorage.setItem('belop_gemini_key', geminiApiKey);
  }, [geminiApiKey]);

  useEffect(() => {
    localStorage.setItem('belop_model', selectedModel);
  }, [selectedModel]);

  useEffect(() => {
    localStorage.setItem('belop_temp', String(temperature));
  }, [temperature]);

  useEffect(() => {
    localStorage.setItem('belop_agents', JSON.stringify(agents));
  }, [agents]);

  useEffect(() => {
    localStorage.setItem('belop_chats', JSON.stringify(conversations));
  }, [conversations]);

  // Synchronisation Supabase Auth & Profil & Clé API globale
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !user) {
      setProfile(null);
      return;
    }

    const loadUserAndConfig = async () => {
      const { data: profData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      if (profData) {
        setProfile(profData);
        if (profData.fcm_token) setFcmToken(profData.fcm_token);
      }

      const { data: cfgData } = await supabase
        .from('app_config')
        .select('gemini_api_key, default_model')
        .eq('id', 'global')
        .single();

      if (cfgData?.gemini_api_key) {
        setGeminiApiKey(cfgData.gemini_api_key);
      }
      if (cfgData?.default_model && !localStorage.getItem('belop_model')) {
        setSelectedModel(cfgData.default_model);
      }
    };

    loadUserAndConfig();
  }, [user]);

  // Écoute des notifications push en premier plan
  useEffect(() => {
    let unsub = () => {};
    subscribeForegroundPush((payload) => {
      if (payload?.notification?.title) {
        new Notification(payload.notification.title, {
          body: payload.notification.body || '',
          icon: '/belop-icon.png',
        });
      }
    }).then((fn) => {
      unsub = fn;
    });
    return () => unsub();
  }, []);

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setProfile(null);
    if (activePage === 'admin') setActivePage('chat');
  };

  if (isBlocked) {
    return <BlockedScreen email={userEmail} onLogout={handleLogout} />;
  }

  const activeAgent = agents.find((a) => a.id === activeAgentId) || agents[0];
  const currentConversation = conversations.find((c) => c.id === currentChatId);

  const handleNewChat = () => {
    const newId = Date.now().toString();
    const newChat = { id: newId, title: 'Nouvelle discussion', messages: [] };
    setConversations((prev) => [newChat, ...prev]);
    setCurrentChatId(newId);
  };

  const handleUpdateMessages = (newMessages, firstPromptTitle) => {
    if (!currentChatId) {
      const newId = Date.now().toString();
      const newChat = {
        id: newId,
        title: firstPromptTitle || 'Discussion',
        messages: newMessages,
      };
      setConversations((prev) => [newChat, ...prev]);
      setCurrentChatId(newId);
      return;
    }

    setConversations((prev) =>
      prev.map((chat) => {
        if (chat.id !== currentChatId) return chat;
        const shouldUpdateTitle = chat.messages.length === 0 && firstPromptTitle;
        return {
          ...chat,
          title: shouldUpdateTitle ? firstPromptTitle : chat.title,
          messages: newMessages,
        };
      })
    );
  };

  const handleDeleteChat = (id) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (currentChatId === id) setCurrentChatId(null);
  };

  const handleUsePrompt = (promptText) => {
    const newId = Date.now().toString();
    const newChat = {
      id: newId,
      title: promptText.slice(0, 40),
      messages: [
        {
          id: `${Date.now()}-p`,
          role: 'user',
          text: promptText,
        },
      ],
    };
    setConversations((prev) => [newChat, ...prev]);
    setCurrentChatId(newId);
    setActivePage('chat');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden select-none sm:select-auto">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        conversations={conversations}
        currentChatId={currentChatId}
        onSelectChat={setCurrentChatId}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        user={user}
        isAdmin={isAdmin}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1 h-full overflow-hidden">
        {activePage === 'chat' && (
          <ChatView
            conversation={currentConversation}
            onUpdateMessages={handleUpdateMessages}
            selectedModel={selectedModel}
            setSelectedModel={setSelectedModel}
            activeAgent={activeAgent}
            geminiApiKey={geminiApiKey}
            temperature={temperature}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          />
        )}

        {activePage === 'agents' && (
          <AgentsView
            agents={agents}
            activeAgentId={activeAgentId}
            onSelectAgent={(id) => {
              setActiveAgentId(id);
              setActivePage('chat');
            }}
            onAddAgent={(newAgent) => setAgents((prev) => [...prev, newAgent])}
            onDeleteAgent={(id) => {
              setAgents((prev) => prev.filter((a) => a.id !== id));
              if (activeAgentId === id) setActiveAgentId('general');
            }}
          />
        )}

        {activePage === 'prompts' && <PromptsView onUsePrompt={handleUsePrompt} />}

        {activePage === 'settings' && (
          <SettingsView
            temperature={temperature}
            setTemperature={setTemperature}
            onClearAllChats={() => {
              setConversations([]);
              setCurrentChatId(null);
            }}
            user={user}
            pushEnabled={Boolean(fcmToken)}
            onPushTokenSaved={(tok) => {
              setFcmToken(tok);
              localStorage.setItem('belop_fcm_token', tok);
            }}
          />
        )}

        {activePage === 'admin' && isAdmin && (
          <AdminView
            currentUserEmail={userEmail}
            geminiApiKey={geminiApiKey}
            onUpdateGeminiKey={setGeminiApiKey}
            defaultModel={selectedModel}
            onUpdateDefaultModel={setSelectedModel}
          />
        )}
      </main>

      {authModalOpen && (
        <AuthModal
          onClose={() => setAuthModalOpen(false)}
          onGuestContinue={() => setAuthModalOpen(false)}
        />
      )}
    </div>
  );
}
