import { BookOpenCheck, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { cn } from "../../utils/cn.js";
import Button from "../ui/Button.jsx";
import SidebarNav from "./SidebarNav.jsx";

function Brand({ collapsed }) {
    const { t } = useLanguage();
    return (
        <div
            className={cn(
                "flex h-14 shrink-0 items-center gap-2 border-b border-border font-semibold",
                collapsed ? "justify-center" : "px-4",
            )}
        >
            <BookOpenCheck
                size={20}
                className="shrink-0 text-primary"
                aria-hidden
            />
            {!collapsed && <span className="truncate">{t("app.short")}</span>}
        </div>
    );
}

/**
 * Desktop (lg+): স্থায়ী Sidebar, সংকুচিত/প্রসারিত করা যায়।
 * Mobile: বাঁ দিক থেকে আসা Drawer, কেবল খোলা থাকলে render হয়।
 */
export default function Sidebar({
    collapsed,
    onToggleCollapse,
    mobileOpen,
    onCloseMobile,
}) {
    const { t } = useLanguage();
    const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
    const toggleLabel = collapsed ? t("nav.expand") : t("nav.collapse");

    return (
        <>
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border bg-sidebar transition-[width] lg:flex",
                    collapsed ? "w-16" : "w-64",
                )}
            >
                <Brand collapsed={collapsed} />
                <SidebarNav collapsed={collapsed} />
                <div
                    className={cn(
                        "border-t border-border p-2",
                        collapsed && "flex justify-center",
                    )}
                >
                    <Button
                        variant="ghost"
                        size={collapsed ? "icon" : "md"}
                        onClick={onToggleCollapse}
                        aria-label={toggleLabel}
                        title={toggleLabel}
                        className={cn(!collapsed && "w-full justify-start")}
                    >
                        <ToggleIcon size={18} aria-hidden />
                        {!collapsed && <span>{toggleLabel}</span>}
                    </Button>
                </div>
            </aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <button
                        type="button"
                        aria-label={t("nav.closeMenu")}
                        className="absolute inset-0 bg-black/50"
                        onClick={onCloseMobile}
                    />
                    <aside className="relative flex h-full w-72 max-w-[85%] flex-col bg-sidebar shadow-pop">
                        <div className="flex h-14 items-center justify-between border-b border-border pl-4 pr-2">
                            <div className="flex items-center gap-2 font-semibold">
                                <BookOpenCheck
                                    size={20}
                                    className="text-primary"
                                    aria-hidden
                                />
                                <span>{t("app.short")}</span>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={onCloseMobile}
                                aria-label={t("nav.closeMenu")}
                            >
                                <X size={18} />
                            </Button>
                        </div>
                        <SidebarNav onNavigate={onCloseMobile} />
                    </aside>
                </div>
            )}
        </>
    );
}
