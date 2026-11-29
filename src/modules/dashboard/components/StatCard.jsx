import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { formatNumber } from "../../../utils/format.js";
import Card from "../../../components/ui/Card.jsx";

// value === null: মডিউল এখনো নেই। hint দেখায়, সংখ্যা নয়।
export default function StatCard({ icon: Icon, label, value, hint, loading }) {
    const { lang } = useLanguage();
    return (
        <Card className="flex items-start gap-3 p-4">
            {Icon && (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
                    <Icon size={20} aria-hidden />
                </span>
            )}
            <div className="min-w-0">
                <p className="truncate text-sm text-text-secondary">{label}</p>
                {loading ?
                    <div className="mt-1 h-7 w-16 animate-pulse rounded bg-border" />
                :   <p className="text-2xl font-semibold">
                        {value === null || value === undefined ?
                            "—"
                        :   formatNumber(value, lang)}
                    </p>
                }
                {hint && <p className="text-xs text-muted">{hint}</p>}
            </div>
        </Card>
    );
}
