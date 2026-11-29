import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { STORAGE_KEYS } from "../../constants/storageKeys.js";
import { storageAdapter } from "../../storage/storageAdapter.js";
import { cn } from "../../utils/cn.js";
import Navbar from "../../components/layout/Navbar.jsx";
import Sidebar from "../../components/layout/Sidebar.jsx";

export default function DashboardLayout() {
    const { t } = useLanguage();
    const [collapsed, setCollapsed] = useState(
        () => storageAdapter.get(STORAGE_KEYS.sidebarCollapsed, false) === true,
    );
    const [mobileOpen, setMobileOpen] = useState(false);

    const toggleCollapsed = () => {
        const next = !collapsed;
        setCollapsed(next);
        storageAdapter.set(STORAGE_KEYS.sidebarCollapsed, next);
    };

    // Mobile Drawer খোলা থাকলে Esc চাপলে বন্ধ
    useEffect(() => {
        if (!mobileOpen) return undefined;
        const onKey = (e) => e.key === "Escape" && setMobileOpen(false);
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [mobileOpen]);

    return (
        <div className="min-h-screen">
            <a
                href="#main"
                className="sr-only z-50 rounded-control bg-primary px-3 py-2 text-on-primary focus:not-sr-only focus:fixed focus:left-2 focus:top-2"
            >
                {t("nav.skip")}
            </a>
            <Sidebar
                collapsed={collapsed}
                onToggleCollapse={toggleCollapsed}
                mobileOpen={mobileOpen}
                onCloseMobile={() => setMobileOpen(false)}
            />
            <div
                className={cn(
                    "transition-[padding]",
                    collapsed ? "lg:pl-16" : "lg:pl-64",
                )}
            >
                <Navbar onOpenMenu={() => setMobileOpen(true)} />
                <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
