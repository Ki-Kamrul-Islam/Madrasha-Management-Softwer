import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { applyTheme } from "../theme/index.js";
import { storageAdapter } from "../storage/storageAdapter.js";
import { STORAGE_KEYS } from "../constants/storageKeys.js";

const ThemeContext = createContext(null);
const MODES = ["light", "dark", "system"];
const systemPrefersDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

export function ThemeProvider({ children }) {
  const [mode, setModeState] = useState(() => {
    const saved = storageAdapter.get(STORAGE_KEYS.theme, "system");
    return MODES.includes(saved) ? saved : "system";
  });
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  // System mode-এ OS-এর পরিবর্তন সঙ্গে সঙ্গে ধরা
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const resolved = mode === "system" ? (systemDark ? "dark" : "light") : mode;

  useEffect(() => {
    applyTheme(resolved);
  }, [resolved]);

  const setMode = useCallback((next) => {
    setModeState(next);
    storageAdapter.set(STORAGE_KEYS.theme, next);
  }, []);

  const cycleMode = useCallback(() => {
    setMode(MODES[(MODES.indexOf(mode) + 1) % MODES.length]);
  }, [mode, setMode]);

  const value = useMemo(() => ({ mode, resolved, setMode, cycleMode }), [mode, resolved, setMode, cycleMode]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
