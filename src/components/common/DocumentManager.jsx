import { useState } from "react";
import { Download, FileText, Trash2 } from "lucide-react";
import {
    DOCUMENT_MIME_TYPES,
    MAX_DOCUMENT_BYTES,
} from "../../constants/academic.js";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useNotify } from "../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../utils/AppError.js";
import { formatBytes, readFileAsDataUrl } from "../../utils/file.js";
import { formatDate } from "../../utils/format.js";
import Button from "../ui/Button.jsx";
import Card from "../ui/Card.jsx";
import ConfirmDialog from "../ui/ConfirmDialog.jsx";
import FormField from "../ui/FormField.jsx";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";

/**
 * শিক্ষার্থী ও কর্মী দুজনের নথির জন্য একই Component।
 * types: নথির ধরনের তালিকা, typeLabel(type): ধরনের নাম, onAdd/onRemove: Service-এ পাঠানোর ফাংশন
 */
export default function DocumentManager({
    documents,
    types,
    typeLabel,
    canEdit,
    onAdd,
    onRemove,
}) {
    const { t, lang } = useLanguage();
    const notify = useNotify();
    const [type, setType] = useState(types[0]);
    const [title, setTitle] = useState("");
    const [file, setFile] = useState(null);
    const [fileKey, setFileKey] = useState(0); // ফাইল ইনপুট খালি করতে
    const [formError, setFormError] = useState(null);
    const [busy, setBusy] = useState(false);
    const [removing, setRemoving] = useState(null);

    const submit = async (e) => {
        e.preventDefault();
        setFormError(null);
        if (!file) return setFormError(t("docs.chooseFile"));
        if (!DOCUMENT_MIME_TYPES.includes(file.type))
            return setFormError(t("errors.invalidFile"));
        if (file.size > MAX_DOCUMENT_BYTES)
            return setFormError(t("errors.fileTooLarge"));
        setBusy(true);
        try {
            await onAdd({
                type,
                title,
                fileName: file.name,
                mimeType: file.type,
                size: file.size,
                dataUrl: await readFileAsDataUrl(file),
            });
            notify.success(t("docs.added"));
            setTitle("");
            setFile(null);
            setFileKey((k) => k + 1);
        } catch (err) {
            setFormError(errorMessage(t, err));
        } finally {
            setBusy(false);
        }
    };

    const confirmRemove = async () => {
        setBusy(true);
        try {
            await onRemove(removing.id);
            notify.success(t("docs.removed"));
        } catch (err) {
            notify.error(errorMessage(t, err));
        } finally {
            setBusy(false);
            setRemoving(null);
        }
    };

    return (
        <div className="space-y-4">
            {canEdit && (
                <Card>
                    <form
                        onSubmit={submit}
                        noValidate
                        className="grid gap-3 sm:grid-cols-2"
                    >
                        <FormField id="docType" label={t("docs.docType")}>
                            <Select
                                id="docType"
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                            >
                                {types.map((d) => (
                                    <option key={d} value={d}>
                                        {typeLabel(d)}
                                    </option>
                                ))}
                            </Select>
                        </FormField>
                        <FormField id="docTitle" label={t("docs.docTitle")}>
                            <Input
                                id="docTitle"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </FormField>
                        <div className="sm:col-span-2">
                            <FormField id="docFile" label={t("docs.docFile")}>
                                <Input
                                    key={fileKey}
                                    id="docFile"
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                                    onChange={(e) =>
                                        setFile(e.target.files?.[0] ?? null)
                                    }
                                    className="h-auto py-2"
                                />
                            </FormField>
                            <p className="mt-1 text-xs text-muted">
                                {t("docs.limit")}
                            </p>
                        </div>
                        {formError && (
                            <p
                                role="alert"
                                className="text-sm text-danger sm:col-span-2"
                            >
                                {formError}
                            </p>
                        )}
                        <div className="sm:col-span-2">
                            <Button type="submit" disabled={busy}>
                                {t("docs.upload")}
                            </Button>
                        </div>
                    </form>
                </Card>
            )}

            <Card className="p-0">
                {documents.length === 0 ?
                    <p className="p-6 text-center text-sm text-text-secondary">
                        {t("docs.empty")}
                    </p>
                :   <ul className="divide-y divide-border">
                        {documents.map((d) => (
                            <li
                                key={d.id}
                                className="flex items-center gap-3 p-4"
                            >
                                <FileText
                                    size={20}
                                    className="shrink-0 text-primary"
                                    aria-hidden
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-medium">
                                        {d.title}
                                    </p>
                                    <p className="text-xs text-text-secondary">
                                        {typeLabel(d.type)} ·{" "}
                                        {formatBytes(d.size)} ·{" "}
                                        {formatDate(d.createdAt, lang)}
                                    </p>
                                </div>
                                <a
                                    href={d.dataUrl}
                                    download={d.fileName}
                                    aria-label={`${t("docs.download")}: ${d.title}`}
                                    title={t("docs.download")}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-control text-text-secondary hover:bg-primary-soft hover:text-primary"
                                >
                                    <Download size={16} />
                                </a>
                                {canEdit && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setRemoving(d)}
                                        aria-label={`${t("docs.remove")}: ${d.title}`}
                                        title={t("docs.remove")}
                                    >
                                        <Trash2 size={16} />
                                    </Button>
                                )}
                            </li>
                        ))}
                    </ul>
                }
            </Card>

            {removing && (
                <ConfirmDialog
                    danger
                    busy={busy}
                    title={t("docs.remove")}
                    message={`${t("docs.confirmRemove")} ${removing.title}`}
                    confirmLabel={t("docs.remove")}
                    onConfirm={confirmRemove}
                    onCancel={() => setRemoving(null)}
                />
            )}
        </div>
    );
}
