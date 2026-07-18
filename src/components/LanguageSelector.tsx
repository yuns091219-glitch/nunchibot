import React from "react";
import { Language } from "../types";
import { SUPPORTED_LANGUAGES } from "../data";
import { Check } from "lucide-react";

interface LanguageSelectorProps {
  selectedLanguage: string;
  onChangeLanguage: (code: string) => void;
}

export default function LanguageSelector({
  selectedLanguage,
  onChangeLanguage,
}: LanguageSelectorProps) {
  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === selectedLanguage) || SUPPORTED_LANGUAGES[1];

  return (
    <div className="bg-white border border-amber-100 rounded-2xl p-6 shadow-xs relative z-10" id="language-selector-card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <span className="text-xl">🌐</span> 번역할 모국어 선택
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            알림장을 번역하고 눈치 분석을 받아볼 언어를 골라주세요.
          </p>
        </div>
        <div className="self-start sm:self-center px-4 py-2 bg-amber-100/80 border border-amber-200 rounded-xl text-xs font-bold text-amber-900 flex items-center gap-2 animate-pulse">
          <span className="text-base">{currentLang.flag}</span>
          <span>{currentLang.nativeName} ({currentLang.name})</span>
        </div>
      </div>
 
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {SUPPORTED_LANGUAGES.map((lang) => {
          const isSelected = lang.code === selectedLanguage;
          return (
            <button
              key={lang.code}
              id={`lang-btn-${lang.code}`}
              type="button"
              onClick={() => onChangeLanguage(lang.code)}
              className={`flex items-center justify-between px-3.5 py-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                isSelected
                  ? "bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-500/15 scale-[1.02] font-semibold"
                  : "bg-amber-50/20 hover:bg-amber-50/55 border-amber-100/60 text-slate-700 hover:border-amber-200"
              }`}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <span className="text-xl shrink-0 font-normal" role="img" aria-label={lang.name}>
                  {lang.flag}
                </span>
                <div className="flex flex-col min-w-0">
                  <span className={`text-xs font-bold truncate ${isSelected ? "text-white" : "text-slate-800"}`}>
                    {lang.nativeName}
                  </span>
                  <span className={`text-[10px] truncate ${isSelected ? "text-amber-100" : "text-slate-400"}`}>
                    {lang.name}
                  </span>
                </div>
              </div>
              {isSelected && (
                <Check className="w-4 h-4 text-white shrink-0 ml-1 stroke-[2.5]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
