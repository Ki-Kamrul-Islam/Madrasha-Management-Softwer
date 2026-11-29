import { useLanguage } from "../../contexts/LanguageContext.jsx";

// error হলো zod-এর message (i18n key)
export default function FormField({ id, label, error, children }) {
    const { t } = useLanguage();
    return (
        <div className="space-y-1">
            <label htmlFor={id} className="text-sm font-medium">
                {label}
            </label>
            {children}
            {error && (
                <p
                    id={`${id}-error`}
                    role="alert"
                    className="text-xs text-danger"
                >
                    {t(error)}
                </p>
            )}
        </div>
    );
}
