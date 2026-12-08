import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Send,
  ImagePlus,
  X,
  Copy,
  Check,
  User,
  Menu,
  AlertCircle,
} from 'lucide-react';
import { BELOP_MODELS, streamBelopResponse } from '../services/geminiService';
import { useTheme } from '../context/ThemeContext';

function CodeBlock({ inline, className, children, isDarkMain, ...props }) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const codeText = String(children).replace(/\n$/, '');

  const handleCopy = () => {
    navigator.clipboard.writeText(codeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (inline) {
    return (
      <code
        className={`px-1.5 py-0.5 rounded text-sm font-mono ${
          isDarkMain ? 'bg-white/10 text-[#00E5FF]' : 'bg-zinc-100 text-[#2962FF]'
        }`}
        {...props}
      >
        {children}
      </code>
    );
  }

  return (
    <div
      className={`my-3 rounded-2xl overflow-hidden border ${
        isDarkMain ? 'border-white/15 bg-[#070912]' : 'border-zinc-200 bg-zinc-50'
      }`}
    >
      <div
        className={`flex items-center justify-between px-4 py-2 text-xs border-b ${
          isDarkMain
            ? 'bg-white/5 border-white/10 text-zinc-400'
            : 'bg-zinc-100 border-zinc-200 text-zinc-600'
        }`}
      >
        <span className="font-mono uppercase">{match ? match[1] : 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 font-medium hover:opacity-80 transition"
        >
          {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
          <span>{copied ? 'Copié' : 'Copier'}</span>
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm font-mono leading-relaxed">
        <code {...props}>{children}</code>
      </pre>
    </div>
  );
}

export default function ChatView({
  conversation,
  onUpdateMessages,
  selectedModel,
  setSelectedModel,
  activeAgent,
  geminiApiKey,
  temperature,
  onToggleSidebar,
}) {
  const { palette } = useTheme();
  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const messages = conversation?.messages || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      setAttachedImage({
        base64,
        mimeType: file.type,
        preview: reader.result,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (customPrompt) => {
    const textToSend = typeof customPrompt === 'string' ? customPrompt : input;
    if ((!textToSend.trim() && !attachedImage) || isStreaming) return;

    setError('');
    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: textToSend.trim(),
      image: attachedImage,
    };

    const updatedMessages = [...messages, userMessage];
    onUpdateMessages(updatedMessages, textToSend.trim().slice(0, 45));
    setInput('');
    setAttachedImage(null);
    setIsStreaming(true);

    const assistantMsgId = (Date.now() + 1).toString();
    let accumulatedText = '';

    onUpdateMessages([
      ...updatedMessages,
      { id: assistantMsgId, role: 'model', text: '' },
    ]);

    try {
      const stream = streamBelopResponse({
        apiKey: geminiApiKey,
        model: selectedModel,
        messages: updatedMessages,
        systemInstruction: activeAgent?.systemPrompt,
        temperature,
      });

      for await (const chunk of stream) {
        accumulatedText += chunk;
        onUpdateMessages([
          ...updatedMessages,
          { id: assistantMsgId, role: 'model', text: accumulatedText },
        ]);
      }
    } catch (err) {
      setError(err.message || 'Erreur de communication avec BELOP.');
      onUpdateMessages(updatedMessages);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={`flex flex-col h-full ${palette.appBg}`}>
      {/* Barre supérieure */}
      <header
        className={`h-14 border-b px-4 flex items-center justify-between backdrop-blur shrink-0 ${palette.headerBg}`}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-lg hover:bg-zinc-500/10"
          >
            <Menu size={20} />
          </button>

          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className={`text-sm font-medium rounded-xl border px-3 py-1.5 focus:outline-none ${palette.inputBg}`}
          >
            {BELOP_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} — {m.badge}
              </option>
            ))}
          </select>
        </div>

        <div className={`flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full border ${palette.surface}`}>
          <img src="/belop-icon.png" alt="" className="w-4 h-4 rounded-full object-cover" />
          <span>{activeAgent?.name || 'BELOP Assistant'}</span>
        </div>
      </header>

      {/* Fil de discussion */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <div className="py-12 text-center space-y-6">
              <img
                src="/belop-icon.png"
                alt="BELOP"
                className="w-20 h-20 mx-auto rounded-3xl object-cover shadow-xl"
              />
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Bienvenue sur BELOP
                </h1>
                <p className={`text-sm mt-1.5 ${palette.textMuted}`}>
                  Agent : <strong>{activeAgent?.name}</strong> • Modèle : <strong>{selectedModel}</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto text-left">
                {[
                  'Structure une architecture complète pour mon application',
                  'Résume et clarifie un problème technique complexe',
                  'Rédige un plan d’action clair et pragmatique',
                  'Analyse une capture d’écran ou un extrait de code',
                ].map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(suggestion)}
                    className={`p-4 rounded-2xl border text-sm font-medium transition ${palette.surface} ${palette.surfaceHover}`}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'model' && (
                  <img
                    src="/belop-icon.png"
                    alt="BELOP"
                    className="w-8 h-8 rounded-xl object-cover shrink-0 mt-1"
                  />
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? palette.userBubble
                      : 'bg-transparent w-full'
                  }`}
                >
                  {msg.image && (
                    <img
                      src={msg.image.preview}
                      alt="Pièce jointe"
                      className="max-h-60 rounded-xl mb-2 border border-zinc-500/20"
                    />
                  )}
                  {msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</p>
                  ) : (
                    <div className="markdown-body text-sm">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code: (props) => (
                            <CodeBlock {...props} isDarkMain={palette.isDarkMain} />
                          ),
                        }}
                      >
                        {msg.text || '▋'}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div
                    className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 mt-1 ${palette.surface}`}
                  >
                    <User size={16} />
                  </div>
                )}
              </div>
            ))
          )}

          {error && (
            <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 text-sm flex items-center gap-2">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Zone de saisie + Bouton d'envoi aux couleurs de l'icône BELOP */}
      <div className={`p-4 border-t ${palette.headerBg}`}>
        <div className="max-w-3xl mx-auto">
          {attachedImage && (
            <div className="relative inline-block mb-2">
              <img
                src={attachedImage.preview}
                alt="Aperçu"
                className="h-16 rounded-xl border border-zinc-400/30"
              />
              <button
                onClick={() => setAttachedImage(null)}
                className="absolute -top-2 -right-2 belop-accent-btn rounded-full p-1"
              >
                <X size={12} />
              </button>
            </div>
          )}

          <div
            className={`flex items-end gap-2 rounded-2xl border p-2 shadow-sm transition ${palette.inputBg}`}
          >
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`p-2.5 rounded-xl transition ${palette.textMuted} ${palette.surfaceHover}`}
              title="Ajouter une image"
            >
              <ImagePlus size={20} />
            </button>

            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Écrivez à BELOP..."
              className="flex-1 bg-transparent text-sm resize-none py-2.5 px-2 focus:outline-none max-h-40"
            />

            <button
              type="button"
              onClick={() => handleSend()}
              disabled={isStreaming || (!input.trim() && !attachedImage)}
              className="belop-accent-btn p-2.5 rounded-xl flex items-center justify-center shrink-0"
              title="Envoyer"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
