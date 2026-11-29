import { useLanguage } from "../../contexts/LanguageContext.jsx";
import Button from "./Button.jsx";
import Modal from "./Modal.jsx";

export default function ConfirmDialog({
    title,
    message,
    confirmLabel,
    danger = false,
    busy = false,
    onConfirm,
    onCancel,
}) {
    const { t } = useLanguage();
    return (
        <Modal title={title} onClose={onCancel}>
            <p className="text-sm text-text-secondary">{message}</p>
            <div className="mt-5 flex justify-end gap-2">
                <Button variant="outline" onClick={onCancel} disabled={busy}>
                    {t("common.cancel")}
                </Button>
                <Button
                    variant={danger ? "danger" : "primary"}
                    onClick={onConfirm}
                    disabled={busy}
                >
                    {confirmLabel ?? t("ui.confirm")}
                </Button>
            </div>
        </Modal>
    );
}
