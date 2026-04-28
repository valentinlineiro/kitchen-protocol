/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Language } from '../i18n';
import { Globe } from 'lucide-react';

interface LanguageSelectorProps {
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
}

export default function LanguageSelector({ currentLanguage, onLanguageChange }: LanguageSelectorProps) {
  const languages: { code: Language; label: string }[] = [
    { code: 'en', label: 'EN' },
    { code: 'es', label: 'ES' },
    { code: 'fr', label: 'FR' }
  ];

  return (
    <div className="flex items-center gap-1.5 p-1 bg-white/5 border border-white/5 rounded-xl">
      <Globe className="w-3 h-3 text-slate-600 ml-2 mr-1" />
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => onLanguageChange(lang.code)}
          className={`px-2.5 py-1 text-[9px] font-mono font-bold rounded-lg transition-all ${
            currentLanguage === lang.code 
            ? 'bg-kitchen-accent text-black' 
            : 'text-slate-600 hover:text-slate-400 font-bold opacity-60 hover:opacity-100'
          }`}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
}
