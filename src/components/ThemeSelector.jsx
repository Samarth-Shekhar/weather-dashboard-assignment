import React, { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';

const ThemeSelector = () => {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'default' : 'light');
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <button 
      className="btn glass-panel font-medium animate-in"
      onClick={toggleTheme}
      title="Toggle Light/Dark Mode"
      style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}
    >
      {isDark ? <Sun size={18} className="theme-icon" style={{ color: '#eab308' }} /> : <Moon size={18} className="theme-icon" style={{ color: '#7c3aed' }} />}
      <span className="text-sm">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
    </button>
  );
};

export default ThemeSelector;
