import { useRef } from "react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import { resizeImageToDataUrl } from "../../../utils/image.js";
import Button from "../../../components/ui/Button.jsx";
import StudentAvatar from "./StudentAvatar.jsx";

export default function PhotoField({ name, value, onChange }) {
    const { t } = useLanguage();
    const notify = useNotify();
    const inputRef = useRef(null);

    const pick = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        try {
            onChange(await resizeImageToDataUrl(file));
        } catch (err) {
            notify.error(errorMessage(t, err));
        }
    };

    return (
        <div className="flex items-center gap-3">
            <StudentAvatar name={name || "?"} src={value} size={64} />
            <div className="flex flex-wrap gap-2">
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    onChange={pick}
                    className="sr-only"
                    tabIndex={-1}
                    aria-label={t("students.uploadPhoto")}
                />
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => inputRef.current?.click()}
                >
                    {t("students.uploadPhoto")}
                </Button>
                {value && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onChange(null)}
                    >
                        {t("students.removePhoto")}
                    </Button>
                )}
            </div>
        </div>
    );
}
