import { GoogleGenAI } from '@google/genai';

export const DEFAULT_BELOP_GEMINI_KEY =
  import.meta.env.VITE_DEFAULT_GEMINI_KEY ||
  'AQ.Ab8RN6I2TnyFJJReEfr6CxII85Dy32SZdVbEsaXxz1l-4DaUUw';

export const BELOP_MODELS = [
  {
    id: 'gemini-3.8-flash',
    name: 'BELOP Flash 3.8',
    badge: 'Rapide & Multimodal',
    description: 'Réponses rapides, code, analyse d’images et raisonnement quotidien.',
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'BELOP Hydrogen 4',
    badge: 'Nouvelle génération',
    description: 'Modèle avancé pour les tâches complexes et la rédaction structurée.',
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'BELOP Lite 3.5',
    badge: 'Ultra-rapide',
    description: 'Faible latence pour les réponses instantanées.',
  },
];

function buildContents(messages) {
  return messages.map((msg) => {
    const parts = [];
    if (msg.image) {
      parts.push({
        inlineData: {
          data: msg.image.base64,
          mimeType: msg.image.mimeType,
        },
      });
    }
    if (msg.text) {
      parts.push({ text: msg.text });
    }
    return {
      role: msg.role === 'user' ? 'user' : 'model',
      parts,
    };
  });
}

export async function* streamBelopResponse({
  apiKey,
  model = 'gemini-3.8-flash',
  messages,
  systemInstruction,
  temperature = 0.7,
}) {
  const effectiveKey = (apiKey || DEFAULT_BELOP_GEMINI_KEY || '').trim();
  if (!effectiveKey) {
    throw new Error('Aucune clé API Gemini disponible. Configurez-la dans l’espace Admin.');
  }

  const contents = buildContents(messages);
  const sysPrompt =
    systemInstruction ||
    'Tu es BELOP, un assistant IA intelligent, clair, précis et utile. Réponds en français sauf demande contraire.';

  try {
    const ai = new GoogleGenAI({ apiKey: effectiveKey });
    const stream = await ai.models.generateContentStream({
      model,
      contents,
      config: {
        systemInstruction: sysPrompt,
        temperature: Number(temperature),
      },
    });

    let yieldedAny = false;
    for await (const chunk of stream) {
      if (chunk.text) {
        yieldedAny = true;
        yield chunk.text;
      }
    }
    if (yieldedAny) return;
  } catch (sdkErr) {
    // Repli REST direct si le format de clé ou l'endpoint requiert un appel REST standard
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(effectiveKey)}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: sysPrompt }] },
        generationConfig: { temperature: Number(temperature) },
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(
        errData.error?.message || sdkErr.message || 'Erreur lors de l’appel à l’API Gemini.'
      );
    }

    const data = await res.json();
    const fullText =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!fullText) {
      throw new Error('Réponse vide reçue de l’API Gemini.');
    }
    yield fullText;
  }
}
