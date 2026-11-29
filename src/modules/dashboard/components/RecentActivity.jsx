import { LogIn, LogOut, ShieldX } from "lucide-react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { formatDateTime } from "../../../utils/format.js";

function describe(item) {
    if (item.reason === "logout")
        return {
            icon: LogOut,
            key: "dashboard.evLogout",
            tone: "text-text-secondary",
        };
    if (item.success)
        return { icon: LogIn, key: "dashboard.evLogin", tone: "text-success" };
    return { icon: ShieldX, key: "dashboard.evFailed", tone: "text-danger" };
}

export default function RecentActivity({ items }) {
    const { t, lang } = useLanguage();
    if (items.length === 0)
        return (
            <p className="text-sm text-text-secondary">
                {t("dashboard.noActivity")}
            </p>
        );

    return (
        <ul className="space-y-3">
            {items.map((item) => {
                const { icon: Icon, key, tone } = describe(item);
                return (
                    <li
                        key={item.id}
                        className="flex items-start gap-2 text-sm"
                    >
                        <Icon
                            size={16}
                            className={`mt-0.5 shrink-0 ${tone}`}
                            aria-hidden
                        />
                        <div className="min-w-0">
                            <p className="truncate">
                                <span className="font-medium">
                                    {item.username ||
                                        t("dashboard.unknownUser")}
                                </span>{" "}
                                · {t(key)}
                            </p>
                            <p className="text-xs text-muted">
                                {formatDateTime(item.at, lang)}
                            </p>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
