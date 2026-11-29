import { useState } from "react";
import { Archive, CheckCircle2, Pencil, Plus } from "lucide-react";
import { PERMISSIONS } from "../../../constants/permissions.js";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import { formatDate } from "../../../utils/format.js";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import DataTable from "../../../components/common/DataTable.jsx";
import { useSessions } from "../hooks/useAcademics.js";
import SessionFormModal from "./SessionFormModal.jsx";

export default function SessionsTab() {
    const { t, lang } = useLanguage();
    const { can } = useAuth();
    const notify = useNotify();
    const canManage = can(PERMISSIONS.ACADEMICS_MANAGE);
    const { sessions, loading, error, actions } = useSessions();
    const [form, setForm] = useState(null);
    const [archiving, setArchiving] = useState(null);
    const [busy, setBusy] = useState(false);

    const makeCurrent = async (s) => {
        try {
            await actions.setCurrent(s.id);
            notify.success(t("academics.currentSet"));
        } catch (err) {
            notify.error(errorMessage(t, err));
        }
    };

    const confirmArchive = async () => {
        setBusy(true);
        try {
            await actions.archive(archiving.id);
            notify.success(t("academics.sessionArchived"));
        } catch (err) {
            notify.error(errorMessage(t, err));
        } finally {
            setBusy(false);
            setArchiving(null);
        }
    };

    const columns = [
        {
            key: "name",
            header: t("academics.sessionName"),
            sortValue: (s) => s.name,
            render: (s) => <span className="font-medium">{s.name}</span>,
        },
        {
            key: "startDate",
            header: t("academics.startDate"),
            sortValue: (s) => s.startDate,
            render: (s) => formatDate(s.startDate, lang),
        },
        {
            key: "endDate",
            header: t("academics.endDate"),
            sortValue: (s) => s.endDate,
            render: (s) => formatDate(s.endDate, lang),
        },
        {
            key: "isCurrent",
            header: t("academics.status"),
            sortValue: (s) => (s.isCurrent ? "0" : "1"),
            render: (s) =>
                s.isCurrent ?
                    <Badge variant="success">
                        {t("academics.currentBadge")}
                    </Badge>
                :   "—",
        },
    ];

    if (canManage) {
        columns.push({
            key: "actions",
            header: t("academics.actions"),
            render: (s) => (
                <div className="flex gap-1">
                    {!s.isCurrent && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => makeCurrent(s)}
                            aria-label={`${t("academics.makeCurrent")}: ${s.name}`}
                            title={t("academics.makeCurrent")}
                        >
                            <CheckCircle2 size={16} />
                        </Button>
                    )}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setForm({ session: s })}
                        aria-label={`${t("academics.editSession")}: ${s.name}`}
                        title={t("academics.editSession")}
                    >
                        <Pencil size={16} />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        disabled={s.isCurrent}
                        onClick={() => setArchiving(s)}
                        aria-label={`${t("academics.archive")}: ${s.name}`}
                        title={t("academics.archive")}
                    >
                        <Archive size={16} />
                    </Button>
                </div>
            ),
        });
    }

    return (
        <div className="space-y-4">
            {canManage && (
                <div className="flex justify-end">
                    <Button onClick={() => setForm({})}>
                        <Plus size={16} aria-hidden />{" "}
                        {t("academics.addSession")}
                    </Button>
                </div>
            )}
            <DataTable
                columns={columns}
                rows={sessions}
                loading={loading}
                error={error}
                searchText={(s) => s.name}
                emptyState={
                    <p className="text-sm text-text-secondary">
                        {t("academics.noSessions")}
                    </p>
                }
            />

            {form && (
                <SessionFormModal
                    session={form.session}
                    onClose={() => setForm(null)}
                    onSubmit={async (values) => {
                        if (form.session)
                            await actions.update(form.session.id, values);
                        else await actions.create(values);
                        notify.success(
                            t(
                                form.session ?
                                    "academics.sessionUpdated"
                                :   "academics.sessionCreated",
                            ),
                        );
                        setForm(null);
                    }}
                />
            )}
            {archiving && (
                <ConfirmDialog
                    danger
                    busy={busy}
                    title={t("academics.archive")}
                    message={`${t("academics.confirmArchiveSession")} ${archiving.name}`}
                    confirmLabel={t("academics.archive")}
                    onConfirm={confirmArchive}
                    onCancel={() => setArchiving(null)}
                />
            )}
        </div>
    );
}
