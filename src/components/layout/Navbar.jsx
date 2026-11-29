import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { findNavItem } from "../../constants/navigation.js";
import Button from "../ui/Button.jsx";
import LanguageSwitcher from "../common/LanguageSwitcher.jsx";
import ThemeSwitcher from "../common/ThemeSwitcher.jsx";
import UserMenu from "./UserMenu.jsx";

export default function Navbar({ onOpenMenu }) {
    const { t } = useLanguage();
    const { pathname } = useLocation();
    const current = findNavItem(pathname);

    return (
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-navbar px-4">
            <Button
                variant="ghost"
                size="icon"
                onClick={onOpenMenu}
                aria-label={t("nav.openMenu")}
                className="lg:hidden"
            >
                <Menu size={20} />
            </Button>
            <p className="min-w-0 flex-1 truncate font-semibold">
                {current ? t(`nav.${current.key}`) : t("app.name")}
            </p>
            <LanguageSwitcher />
            <ThemeSwitcher />
            <UserMenu />
        </header>
    );
}
