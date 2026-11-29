const localeOf = (lang) => (lang === "bn" ? "bn-BD" : "en-GB");

export const formatNumber = (n, lang) =>
    Number(n).toLocaleString(localeOf(lang));
export const formatDateTime = (iso, lang) =>
    new Date(iso).toLocaleString(localeOf(lang));
export const formatWeekday = (iso, lang) =>
    new Date(iso).toLocaleDateString(localeOf(lang), { weekday: "short" });

export const formatDate = (iso, lang) =>
    new Date(iso).toLocaleDateString(localeOf(lang));
