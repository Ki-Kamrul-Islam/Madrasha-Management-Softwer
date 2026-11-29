import { lightTheme } from "./lightTheme.js";
import { darkTheme } from "./darkTheme.js";
import { tokenNames, toCssVar } from "./tokens.js";

export { tokenNames, toCssVar };
export const themes = { light: lightTheme, dark: darkTheme };

/** নির্বাচিত theme-এর token গুলো CSS variable হিসেবে <html>-এ বসায়। Reload লাগে না। */
export function applyTheme(resolved) {
  const root = document.documentElement;
  const values = themes[resolved] ?? themes.light;
  tokenNames.forEach((name) => root.style.setProperty(toCssVar(name), values[name]));
  root.setAttribute("data-theme", resolved);
  root.style.colorScheme = resolved;
}
