import type React from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { formatUiText, UI_TEXT, type UiLanguage, type UiLanguagePreference, type UiTextKey, type UiTextParams } from '../i18n/uiText';
import { getRuntimeInitialLanguage, getUiLanguageStorage, persistUiLanguage } from '../utils/uiLanguage';

type UiLanguageContextValue = {
  language: UiLanguage;
  uiLanguage: UiLanguagePreference;
  setLanguage: (language: UiLanguagePreference) => void;
  chineseOnly: (chinese: string, korean: string) => string;
  t: (key: UiTextKey, params?: UiTextParams) => string;
};

const fallbackContext: UiLanguageContextValue = {
  language: 'zh',
  uiLanguage: 'zh',
  chineseOnly: (chinese) => chinese,
  setLanguage: () => undefined,
  t: (key, params) => formatUiText(UI_TEXT.zh[key], params),
};

const UiLanguageContext = createContext<UiLanguageContextValue | null>(null);

export const UiLanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [uiLanguage, setLanguageState] = useState<UiLanguagePreference>(getRuntimeInitialLanguage);
  // Existing bilingual features share the English dictionary in Korean UI.
  const language: UiLanguage = uiLanguage === 'ko' ? 'en' : uiLanguage;

  const setLanguage = useCallback((nextLanguage: UiLanguagePreference) => {
    setLanguageState(nextLanguage);
    persistUiLanguage(getUiLanguageStorage(), nextLanguage);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = uiLanguage === 'zh' ? 'zh-CN' : uiLanguage;
    }
  }, [uiLanguage]);

  const useKoreanCopy = uiLanguage === 'ko';
  const chineseOnly = useCallback((chinese: string, korean: string) => (
    useKoreanCopy ? korean : chinese
  ), [useKoreanCopy]);

  const value = useMemo<UiLanguageContextValue>(() => ({
    language,
    uiLanguage,
    setLanguage,
    chineseOnly,
    t: (key, params) => formatUiText(UI_TEXT[language][key], params),
  }), [chineseOnly, language, uiLanguage, setLanguage]);

  return (
    <UiLanguageContext.Provider value={value}>
      {children}
    </UiLanguageContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components -- useUiLanguage is a hook, co-located for context access
export function useUiLanguage(): UiLanguageContextValue {
  return useContext(UiLanguageContext) ?? fallbackContext;
}
