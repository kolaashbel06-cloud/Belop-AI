import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem('belop_theme_mode') || 'mix';
  });

  useEffect(() => {
    localStorage.setItem('belop_theme_mode', themeMode);
    const root = document.documentElement;
    root.classList.remove('dark', 'light', 'mix');
    root.classList.add(themeMode);
    if (themeMode === 'dark') {
      root.classList.add('dark');
    }
  }, [themeMode]);

  // Palettes calculées pour : 'light' (blanc), 'dark' (noir), 'mix' (hybride)
  const palette =
    themeMode === 'dark'
      ? {
          isDarkMain: true,
          isDarkSidebar: true,
          appBg: 'bg-[#05060A] text-white',
          sidebarBg: 'bg-[#0B0E17] border-white/10 text-white',
          headerBg: 'bg-[#05060A]/90 border-white/10 text-white',
          surface: 'bg-[#0E121E] border-white/10 text-white',
          surfaceHover: 'hover:bg-[#151B2C]',
          inputBg: 'bg-[#0E121E] border-white/15 text-white placeholder-zinc-500',
          userBubble: 'bg-[#171D2E] text-white border border-white/10',
          textMuted: 'text-zinc-400',
          border: 'border-white/10',
        }
      : themeMode === 'light'
      ? {
          isDarkMain: false,
          isDarkSidebar: false,
          appBg: 'bg-white text-zinc-900',
          sidebarBg: 'bg-[#F8FAFC] border-zinc-200 text-zinc-900',
          headerBg: 'bg-white/90 border-zinc-200 text-zinc-900',
          surface: 'bg-white border-zinc-200 text-zinc-900',
          surfaceHover: 'hover:bg-zinc-100',
          inputBg: 'bg-white border-zinc-300 text-zinc-900 placeholder-zinc-400',
          userBubble: 'bg-zinc-100 text-zinc-900 border border-zinc-200',
          textMuted: 'text-zinc-500',
          border: 'border-zinc-200',
        }
      : {
          // Mode MIX : barre latérale sombre/identité icône + espace principal blanc/clair net
          isDarkMain: false,
          isDarkSidebar: true,
          appBg: 'bg-white text-zinc-900',
          sidebarBg: 'bg-[#070912] border-white/10 text-white',
          headerBg: 'bg-white/90 border-zinc-200 text-zinc-900',
          surface: 'bg-[#F8FAFC] border-zinc-200 text-zinc-900',
          surfaceHover: 'hover:bg-zinc-100',
          inputBg: 'bg-white border-zinc-300 text-zinc-900 placeholder-zinc-400',
          userBubble: 'bg-zinc-100 text-zinc-900 border border-zinc-200',
          textMuted: 'text-zinc-500',
          border: 'border-zinc-200',
        };

  return (
    <ThemeContext.Provider value={{ themeMode, setThemeMode, palette }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
