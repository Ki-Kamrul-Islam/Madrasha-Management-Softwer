import { tokenNames, toCssVar } from "./src/theme/tokens.js";
import { typography } from "./src/theme/typography.js";
import { radius } from "./src/theme/radius.js";
import { shadows } from "./src/theme/shadows.js";

// প্রতিটি token → rgb(var(--color-xxx) / <alpha-value>)
// ফলে Tailwind-এর bg-primary/20 এর মতো opacity-ও কাজ করে।
const colors = Object.fromEntries(
  tokenNames.map((name) => [name, `rgb(var(${toCssVar(name)}) / <alpha-value>)`])
);

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors,
      fontFamily: typography.fontFamily,
      borderRadius: radius,
      boxShadow: shadows,
    },
  },
  plugins: [],
};
