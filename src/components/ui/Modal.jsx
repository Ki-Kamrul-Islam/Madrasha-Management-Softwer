import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import Button from "./Button.jsx";

const sizes = { md: "max-w-md", lg: "max-w-2xl" };

// Native <dialog> ব্যবহার: Esc চাপলে বন্ধ, ফোকাস আটকে থাকে, কীবোর্ড-বান্ধব।
// Component mount হলেই খোলে; বন্ধ করতে parent এটিকে unmount করে (ফলে ফর্ম নতুন করে শুরু হয়)।
export default function Modal({ title, onClose, size = "md", children }) {
    const ref = useRef(null);
    const { t } = useLanguage();

    useEffect(() => {
        const dialog = ref.current;
        if (dialog && !dialog.open) dialog.showModal();
    }, []);

    return (
        <dialog
            ref={ref}
            onCancel={(e) => {
                e.preventDefault();
                onClose();
            }}
            onClick={(e) => e.target === ref.current && onClose()}
            className={`m-auto max-h-[calc(100vh-2rem)] w-full ${sizes[size]} rounded-panel border border-border bg-card p-0 text-text-primary shadow-pop backdrop:bg-black/50`}
        >
            <div className="p-5">
                <div className="mb-4 flex items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold">{title}</h2>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onClose}
                        aria-label={t("ui.close")}
                    >
                        <X size={18} />
                    </Button>
                </div>
                {children}
            </div>
        </dialog>
    );
}
