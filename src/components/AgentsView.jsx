import React, { useState } from 'react';
import { Bot, Plus, Check, Trash2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function AgentsView({
  agents,
  activeAgentId,
  onSelectAgent,
  onAddAgent,
  onDeleteAgent,
}) {
  const { palette } = useTheme();
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim() || !systemPrompt.trim()) return;
    onAddAgent({
      id: Date.now().toString(),
      name: name.trim(),
      role: role.trim() || 'Agent spécialisé',
      systemPrompt: systemPrompt.trim(),
      custom: true,
    });
    setName('');
    setRole('');
    setSystemPrompt('');
  };

  return (
    <div className={`h-full overflow-y-auto p-6 md:p-10 ${palette.appBg}`}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Agents BELOP</h1>
          <p className={`text-sm mt-1 ${palette.textMuted}`}>
            Sélectionnez un profil spécialisé ou créez votre propre agent IA.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent) => {
            const isSelected = agent.id === activeAgentId;
            return (
              <div
                key={agent.id}
                onClick={() => onSelectAgent(agent.id)}
                className={`p-5 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                  palette.surface
                } ${isSelected ? 'ring-2 ring-[#2962FF]' : palette.surfaceHover}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl belop-accent-btn">
                      <Bot size={18} />
                    </div>
                    <div className="flex items-center gap-2">
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#2962FF]/15 text-[#2962FF]">
                          <Check size={12} /> Actif
                        </span>
                      )}
                      {agent.custom && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteAgent(agent.id);
                          }}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                  <h3 className="font-semibold text-base">{agent.name}</h3>
                  <p className="text-xs font-medium text-[#2962FF] mb-2">{agent.role}</p>
                  <p className={`text-xs line-clamp-3 leading-relaxed ${palette.textMuted}`}>
                    {agent.systemPrompt}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleCreate} className={`p-6 rounded-2xl border space-y-4 ${palette.surface}`}>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Plus size={18} className="text-[#2962FF]" /> Créer un agent personnalisé
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nom de l'agent"
              required
              className={`rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2962FF] ${palette.inputBg}`}
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Spécialité (ex: Architecture, Marketing...)"
              className={`rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2962FF] ${palette.inputBg}`}
            />
          </div>
          <textarea
            rows={3}
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            placeholder="Instructions système de cet agent..."
            required
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2962FF] ${palette.inputBg}`}
          />
          <button type="submit" className="belop-accent-btn px-5 py-2.5 rounded-xl text-sm font-semibold">
            Enregistrer l'agent
          </button>
        </form>
      </div>
    </div>
  );
}
