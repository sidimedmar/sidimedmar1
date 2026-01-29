import React from 'react';
import { Languages } from 'lucide-react';
import { Language } from '../types';

interface LanguageSwitchProps {
  currentLang: Language;
  onToggle: (lang: Language) => void;
}

export const LanguageSwitch: React.FC<LanguageSwitchProps> = ({ currentLang, onToggle }) => {
  return (
    <button
      onClick={() => onToggle(currentLang === 'fr' ? 'ar' : 'fr')}
      className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm hover:bg-slate-50 transition-colors text-sm font-medium"
    >
      <Languages className="w-4 h-4" />
      <span>{currentLang === 'fr' ? 'Français' : 'العربية'}</span>
      <span className="text-xs text-slate-400">
        ({currentLang === 'fr' ? 'Switch to Arabic' : 'Passer en Français'})
      </span>
    </button>
  );
};