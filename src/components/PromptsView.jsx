import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const TEMPLATES = [
  {
    category: 'Développement',
    title: 'Revue de code & Sécurité',
    prompt:
      'Analyse ce code, détecte les bugs potentiels, failles de sécurité et pistes d’optimisation :\n\n```\n// Code ici\n```',
  },
  {
    category: 'Produit',
    title: 'Spécifications complètes',
    prompt:
      'Rédige les spécifications fonctionnelles et techniques détaillées pour le projet suivant :',
  },
  {
    category: 'Rédaction',
    title: 'Synthèse exécutive',
    prompt:
      'Résume le contenu suivant en points clés clairs, actionnables et hiérarchisés :',
  },
  {
    category: 'Stratégie',
    title: 'Analyse comparative',
    prompt:
      'Compare ces options sous forme de tableau clair avec avantages, limites et recommandation finale :',
  },
];

export default function PromptsView({ onUsePrompt }) {
  const { palette } = useTheme();

  return (
    <div className={`h-full overflow-y-auto p-6 md:p-10 ${palette.appBg}`}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Prompts BELOP</h1>
          <p className={`text-sm mt-1 ${palette.textMuted}`}>
            Démarrez une discussion ciblée en un clic.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TEMPLATES.map((item, idx) => (
            <div
              key={idx}
              className={`p-5 rounded-2xl border flex flex-col justify-between space-y-4 ${palette.surface}`}
            >
              <div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2962FF] bg-[#2962FF]/10 px-2.5 py-1 rounded-full mb-3">
                  <Sparkles size={12} /> {item.category}
                </span>
                <h3 className="font-semibold text-base">{item.title}</h3>
                <p className={`text-xs mt-2 p-3 rounded-xl border font-mono ${palette.inputBg}`}>
                  {item.prompt}
                </p>
              </div>
              <button
                onClick={() => onUsePrompt(item.prompt)}
                className="belop-accent-btn self-start px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2"
              >
                <span>Utiliser</span>
                <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
