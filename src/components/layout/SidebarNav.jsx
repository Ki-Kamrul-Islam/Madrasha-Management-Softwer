import { NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { NAV_GROUPS } from "../../constants/navigation.js";
import { cn } from "../../utils/cn.js";

// শুধু তৈরি হওয়া (ready) এবং ব্যবহারকারীর অনুমতিপ্রাপ্ত লিংক দেখায়।
export default function SidebarNav({ collapsed = false, onNavigate }) {
    const { t } = useLanguage();
    const { can } = useAuth();

    const groups = NAV_GROUPS.map((g) => ({
        ...g,
        items: g.items.filter((i) => i.ready && can(i.permission)),
    })).filter((g) => g.items.length > 0);

    return (
        <nav
            aria-label={t("nav.main")}
            className="flex-1 space-y-4 overflow-y-auto p-2"
        >
            {groups.map((group) => (
                <div key={group.key}>
                    {group.label && !collapsed && (
                        <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                            {t(`navGroup.${group.key}`)}
                        </p>
                    )}
                    <ul className="space-y-1">
                        {group.items.map((item) => {
                            const Icon = item.icon;
                            const label = t(`nav.${item.key}`);
                            return (
                                <li key={item.key}>
                                    <NavLink
                                        to={item.to}
                                        end={item.end}
                                        onClick={onNavigate}
                                        title={collapsed ? label : undefined}
                                        aria-label={
                                            collapsed ? label : undefined
                                        }
                                        className={({ isActive }) =>
                                            cn(
                                                "flex h-10 items-center gap-3 rounded-control text-sm font-medium transition-colors",
                                                collapsed ? "justify-center" : (
                                                    "px-3"
                                                ),
                                                isActive ?
                                                    "bg-primary-soft text-primary"
                                                :   "text-text-secondary hover:bg-primary-soft/60 hover:text-primary",
                                            )
                                        }
                                    >
                                        <Icon
                                            size={18}
                                            aria-hidden
                                            className="shrink-0"
                                        />
                                        {!collapsed && (
                                            <span className="truncate">
                                                {label}
                                            </span>
                                        )}
                                    </NavLink>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    );
}
