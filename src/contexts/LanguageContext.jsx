import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_LANGUAGE, dictionaries, translate } from "../i18n/index.js";
import { storageAdapter } from "../storage/storageAdapter.js";
import { STORAGE_KEYS } from "../constants/storageKeys.js";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const saved = storageAdapter.get(STORAGE_KEYS.language, DEFAULT_LANGUAGE);
    return dictionaries[saved] ? saved : DEFAULT_LANGUAGE;
  });

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);
    storageAdapter.set(STORAGE_KEYS.language, next);
  }, []);

  const t = useCallback((key) => translate(lang, key), [lang]);
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}
