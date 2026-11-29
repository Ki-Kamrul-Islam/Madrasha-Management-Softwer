import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useLanguage } from "../../contexts/LanguageContext.jsx";

export default function UserMenu() {
    const { user, logout } = useAuth();
    const { t } = useLanguage();
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    // বাইরে ক্লিক বা Esc চাপলে বন্ধ
    useEffect(() => {
        if (!open) return undefined;
        const onDown = (e) =>
            !ref.current?.contains(e.target) && setOpen(false);
        const onKey = (e) => e.key === "Escape" && setOpen(false);
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-label={t("nav.account")}
                className="flex h-9 items-center gap-1.5 rounded-control px-1.5 hover:bg-primary-soft"
            >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-on-primary">
                    {user.fullName.trim().charAt(0).toUpperCase()}
                </span>
                <ChevronDown
                    size={14}
                    aria-hidden
                    className="text-text-secondary"
                />
            </button>
            {open && (
                <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-panel border border-border bg-card p-2 shadow-pop">
                    <div className="px-2 py-1.5">
                        <div className="truncate text-sm font-medium">
                            {user.fullName}
                        </div>
                        <div className="text-xs text-text-secondary">
                            {t(`roleNames.${user.role}`)}
                        </div>
                    </div>
                    <hr className="my-1 border-border" />
                    <button
                        type="button"
                        onClick={logout}
                        className="flex w-full items-center gap-2 rounded-control px-2 py-2 text-sm hover:bg-primary-soft"
                    >
                        <LogOut size={16} aria-hidden />
                        {t("nav.logout")}
                    </button>
                </div>
            )}
        </div>
    );
}
