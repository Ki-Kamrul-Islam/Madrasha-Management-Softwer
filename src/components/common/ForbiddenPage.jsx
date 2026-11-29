import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";

export default function ForbiddenPage() {
    const { t } = useLanguage();
    return (
        <div className="py-16 text-center">
            <ShieldAlert
                size={36}
                className="mx-auto text-danger"
                aria-hidden
            />
            <h1 className="mt-3 text-2xl font-semibold">
                {t("forbidden.title")}
            </h1>
            <p className="mt-1 text-text-secondary">{t("forbidden.message")}</p>
            <Link to="/" className="mt-4 inline-block text-primary underline">
                {t("notFound.back")}
            </Link>
        </div>
    );
}
