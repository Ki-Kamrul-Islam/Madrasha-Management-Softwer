import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { supportedLanguages } from "../../i18n/index.js";
import { cn } from "../../utils/cn.js";

export default function LanguageSwitcher() {
  const { lang, setLang, t } = useLanguage();
  return (
    <div role="group" aria-label={t("common.language")} className="inline-flex rounded-control border border-border p-0.5">
      {supportedLanguages.map(({ code, short }) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={cn(
            "h-7 rounded-[0.375rem] px-2 text-xs font-semibold transition-colors",
            lang === code ? "bg-primary text-on-primary" : "text-text-secondary hover:text-primary"
          )}
        >
          {short}
        </button>
      ))}
    </div>
  );
}
