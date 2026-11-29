// Token নামের একক তালিকা। Tailwind config এবং theme applier দুটোই এটি ব্যবহার করে।
export const tokenNames = [
  "primary", "primary-hover", "primary-soft", "on-primary",
  "secondary", "accent",
  "background", "surface", "card", "sidebar", "navbar",
  "border", "input",
  "text-primary", "text-secondary", "muted",
  "success", "warning", "danger", "info",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6",
];

export const toCssVar = (name) => `--color-${name}`;
