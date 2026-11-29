import { BookOpenCheck } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import LanguageSwitcher from "../../components/common/LanguageSwitcher.jsx";
import ThemeSwitcher from "../../components/common/ThemeSwitcher.jsx";

export default function AuthLayout({ title, subtitle, children }) {
    const { t } = useLanguage();
    return (
        <div className="flex min-h-screen flex-col">
            <header className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2 font-semibold">
                    <BookOpenCheck
                        size={20}
                        className="text-primary"
                        aria-hidden
                    />
                    <span>{t("app.short")}</span>
                </div>
                <div className="flex items-center gap-2">
                    <LanguageSwitcher />
                    <ThemeSwitcher />
                </div>
            </header>
            <main className="flex flex-1 items-center justify-center px-4 pb-16">
                <div className="w-full max-w-sm">
                    <h1 className="text-2xl font-semibold">{title}</h1>
                    {subtitle && (
                        <p className="mt-1 text-sm text-text-secondary">
                            {subtitle}
                        </p>
                    )}
                    <div className="mt-6 rounded-panel border border-border bg-card p-5 shadow-panel">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
}
