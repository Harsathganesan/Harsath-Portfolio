import React, { createContext, useContext, useEffect } from 'react';

export const ACCENT_PRESETS = {
  solar: {
    id: 'solar',
    label: 'Solar Flare',
    primary: '#f59e0b',
    secondary: '#f97316',
    pink: '#e11d48',
    rgb: '245, 158, 11',
  },
};

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const theme = 'dark';
  const accent = 'solar';
  const accentConfig = ACCENT_PRESETS.solar;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-accent', accent);
    root.style.setProperty('--accent-primary', accentConfig.primary);
    root.style.setProperty('--accent-secondary', accentConfig.secondary);
    root.style.setProperty('--accent-pink', accentConfig.pink);
    root.style.setProperty('--accent-rgb', accentConfig.rgb);
    root.style.setProperty('--border-glass-active', `rgba(${accentConfig.rgb}, 0.45)`);
    root.style.setProperty('--shadow-glow', `0 0 24px rgba(${accentConfig.rgb}, 0.28)`);
    localStorage.setItem('portfolio_theme', theme);
    localStorage.setItem('portfolio_accent', accent);
  }, [accentConfig]);

  const toggleTheme = () => {};
  const setAccent = () => {};

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        accent,
        setAccent,
        accentConfig,
        presets: [accentConfig],
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
};
