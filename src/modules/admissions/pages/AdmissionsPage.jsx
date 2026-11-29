import { useMemo, useState } from "react";
import {
    Archive,
    CheckCircle2,
    Clock,
    Eye,
    GraduationCap,
    Hourglass,
    Pencil,
    Plus,
    Search,
    XCircle,
} from "lucide-react";
import { APPLICATION_STATUSES } from "../../../constants/academic.js";
import { PERMISSIONS } from "../../../constants/permissions.js";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useClasses } from "../../../contexts/ClassContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import { formatDate } from "../../../utils/format.js";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import Select from "../../../components/ui/Select.jsx";
import DataTable from "../../../components/common/DataTable.jsx";
import StatCard from "../../dashboard/components/StatCard.jsx";
import ApplicationDetailModal, {
    statusVariant,
} from "../components/ApplicationDetailModal.jsx";
import ApplicationFormModal from "../components/ApplicationFormModal.jsx";
import { useAdmissions } from "../hooks/useAdmissions.js";

const statusIcons = {
    pending: Clock,
    under_review: Search,
    approved: CheckCircle2,
    waitlisted: Hourglass,
    rejected: XCircle,
    enrolled: GraduationCap,
};

export default function AdmissionsPage() {
    const { t, lang } = useLanguage();
    const { can } = useAuth();
    const notify = useNotify();
    const { classes, classLabel, classOrder } = useClasses();
    const { applications, overview, loading, error, actions } = useAdmissions();
    const canManage = can(PERMISSIONS.ADMISSIONS_MANAGE);
    const canEnroll = canManage && can(PERMISSIONS.STUDENTS_EDIT);

    const [classFilter, setClassFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [form, setForm] = useState(null); // { application? }
    const [selectedId, setSelectedId] = useState(null);
    const [archiving, setArchiving] = useState(null);
    const [busy, setBusy] = useState(false);

    const rows = useMemo(
        () =>
            applications.filter(
                (a) =>
                    (!classFilter || a.appliedClass === classFilter) &&
                    (!statusFilter || a.status === statusFilter),
            ),
        [applications, classFilter, statusFilter],
    );
    const selected = applications.find((a) => a.id === selectedId) ?? null;

    const confirmArchive = async () => {
        setBusy(true);
        try {
            await actions.archive(archiving.id);
            notify.success(t("admissions.archived"));
        } catch (err) {
            notify.error(errorMessage(t, err));
        } finally {
            setBusy(false);
            setArchiving(null);
        }
    };

    const columns = [
        {
            key: "applicationNo",
            header: t("admissions.applicationNo"),
            sortValue: (a) => a.applicationNo,
        },
        {
            key: "fullName",
            header: t("admissions.applicant"),
            sortValue: (a) => a.fullName,
            render: (a) => (
                <button
                    type="button"
                    onClick={() => setSelectedId(a.id)}
                    className="font-medium text-primary hover:underline"
                >
                    {a.fullName}
                </button>
            ),
        },
        {
            key: "appliedClass",
            header: t("students.class"),
            sortValue: (a) =>
                String(classOrder(a.appliedClass)).padStart(3, "0"),
            render: (a) => classLabel(a.appliedClass),
        },
        {
            key: "testScore",
            header: t("admissions.testScore"),
            sortValue: (a) =>
                String(Math.round(((a.testScore ?? -1) + 1) * 100)).padStart(
                    8,
                    "0",
                ),
            render: (a) => a.testScore ?? "—",
        },
        {
            key: "meritRank",
            header: t("admissions.merit"),
            sortValue: (a) => String(a.meritRank ?? 99999).padStart(6, "0"),
            render: (a) => a.meritRank ?? "—",
        },
        {
            key: "status",
            header: t("admissions.status"),
            sortValue: (a) => a.status,
            render: (a) => (
                <Badge variant={statusVariant(a.status)}>
                    {t(`admissions.status_${a.status}`)}
                </Badge>
            ),
        },
        {
            key: "applicationDate",
            header: t("admissions.applicationDate"),
            sortValue: (a) => a.applicationDate,
            render: (a) => formatDate(a.applicationDate, lang),
        },
        {
            key: "actions",
            header: t("admissions.actions"),
            render: (a) => {
                const locked = a.status === "enrolled";
                return (
                    <div className="flex gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedId(a.id)}
                            aria-label={`${t("admissions.view")}: ${a.fullName}`}
                            title={t("admissions.view")}
                        >
                            <Eye size={16} />
                        </Button>
                        {canManage && !locked && (
                            <>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setForm({ application: a })}
                                    aria-label={`${t("admissions.edit")}: ${a.fullName}`}
                                    title={t("admissions.edit")}
                                >
                                    <Pencil size={16} />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setArchiving(a)}
                                    aria-label={`${t("admissions.archive")}: ${a.fullName}`}
                                    title={t("admissions.archive")}
                                >
                                    <Archive size={16} />
                                </Button>
                            </>
                        )}
                    </div>
                );
            },
        },
    ];

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold">
                        {t("admissions.title")}
                    </h1>
                    <p className="mt-1 text-text-secondary">
                        {t("admissions.subtitle")}
                    </p>
                </div>
                {canManage && (
                    <Button onClick={() => setForm({})}>
                        <Plus size={16} aria-hidden /> {t("admissions.add")}
                    </Button>
                )}
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
                {APPLICATION_STATUSES.map((status) => (
                    <StatCard
                        key={status}
                        icon={statusIcons[status]}
                        label={t(`admissions.status_${status}`)}
                        value={overview?.counts[status]}
                        loading={loading}
                    />
                ))}
            </div>

            <DataTable
                columns={columns}
                rows={rows}
                loading={loading}
                error={error}
                searchText={(a) =>
                    `${a.fullName} ${a.applicationNo} ${a.fatherName} ${a.guardianPhone}`
                }
                emptyState={
                    <p className="text-sm text-text-secondary">
                        {t("admissions.empty")}
                    </p>
                }
                filters={
                    <>
                        <Select
                            value={classFilter}
                            onChange={(e) => setClassFilter(e.target.value)}
                            aria-label={t("students.class")}
                            className="w-auto"
                        >
                            <option value="">
                                {t("admissions.allClasses")}
                            </option>
                            {classes.map((c) => (
                                <option key={c.key} value={c.key}>
                                    {classLabel(c.key)}
                                </option>
                            ))}
                        </Select>
                        <Select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            aria-label={t("admissions.status")}
                            className="w-auto"
                        >
                            <option value="">
                                {t("admissions.allStatuses")}
                            </option>
                            {APPLICATION_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {t(`admissions.status_${s}`)}
                                </option>
                            ))}
                        </Select>
                    </>
                }
            />

            {form && (
                <ApplicationFormModal
                    application={form.application}
                    onClose={() => setForm(null)}
                    onSubmit={async (values) => {
                        if (form.application)
                            await actions.update(form.application.id, values);
                        else await actions.create(values);
                        notify.success(
                            t(
                                form.application ? "admissions.updated" : (
                                    "admissions.created"
                                ),
                            ),
                        );
                        setForm(null);
                    }}
                />
            )}

            {selected && (
                <ApplicationDetailModal
                    key={selected.id}
                    application={selected}
                    canManage={canManage}
                    canEnroll={canEnroll}
                    actions={actions}
                    onClose={() => setSelectedId(null)}
                />
            )}

            {archiving && (
                <ConfirmDialog
                    danger
                    busy={busy}
                    title={t("admissions.archive")}
                    message={`${t("admissions.confirmArchive")} ${archiving.fullName}`}
                    confirmLabel={t("admissions.archive")}
                    onConfirm={confirmArchive}
                    onCancel={() => setArchiving(null)}
                />
            )}
        </div>
    );
}
