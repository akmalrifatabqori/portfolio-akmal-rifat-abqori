'use client';

import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'dark' : 'light');
    setReady(true);
  }, []);

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // localStorage bisa diblokir; tema tetap berlaku untuk sesi ini.
    }
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="Ganti tema terang atau gelap">
      {ready ? (theme === 'dark' ? 'Terang' : 'Gelap') : 'Tema'}
    </button>
  );
}
