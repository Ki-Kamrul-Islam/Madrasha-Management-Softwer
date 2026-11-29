import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Archive, Download, Pencil, Plus } from "lucide-react";
import { STUDENT_STATUSES } from "../../../constants/academic.js";
import { PERMISSIONS } from "../../../constants/permissions.js";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useClasses } from "../../../contexts/ClassContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import { downloadCsv, toCsv } from "../../../utils/csv.js";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import Select from "../../../components/ui/Select.jsx";
import DataTable from "../../../components/common/DataTable.jsx";
import StudentAvatar from "../components/StudentAvatar.jsx";
import { useStudents } from "../hooks/useStudents.js";

const iconLink =
    "inline-flex h-9 w-9 items-center justify-center rounded-control text-text-secondary hover:bg-primary-soft hover:text-primary";

export default function StudentsPage() {
    const { t } = useLanguage();
    const { can } = useAuth();
    const notify = useNotify();
    const { classes, classLabel, classOrder } = useClasses();
    const { students, loading, error, archive } = useStudents();
    const canEdit = can(PERMISSIONS.STUDENTS_EDIT);

    const [classFilter, setClassFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [archiving, setArchiving] = useState(null);
    const [busy, setBusy] = useState(false);

    const rows = useMemo(
        () =>
            students.filter(
                (s) =>
                    (!classFilter || s.className === classFilter) &&
                    (!statusFilter || s.status === statusFilter) &&
                    (!typeFilter ||
                        (typeFilter === "hifz" ? s.isHifz
                        : typeFilter === "nonhifz" ? !s.isHifz
                        : s.residency === typeFilter)),
            ),
        [students, classFilter, statusFilter, typeFilter],
    );

    const classText = (s) =>
        `${classLabel(s.className)}${s.section ? ` · ${s.section}` : ""}`;

    const exportCsv = () => {
        const columns = [
            { header: t("students.studentId"), value: (s) => s.studentId },
            { header: t("students.fullName"), value: (s) => s.fullName },
            {
                header: t("students.class"),
                value: (s) => classLabel(s.className),
            },
            { header: t("students.section"), value: (s) => s.section },
            { header: t("students.roll"), value: (s) => s.rollNo },
            {
                header: t("students.gender"),
                value: (s) => t(`students.gender_${s.gender}`),
            },
            {
                header: t("students.type"),
                value: (s) =>
                    `${t(`students.residency_${s.residency}`)}${s.isHifz ? ` / ${t("students.hifz")}` : ""}`,
            },
            {
                header: t("students.status"),
                value: (s) => t(`students.status_${s.status}`),
            },
            { header: t("students.fatherName"), value: (s) => s.fatherName },
            {
                header: t("students.guardianPhone"),
                value: (s) => s.guardianPhone,
            },
        ];
        downloadCsv(
            `students-${new Date().toISOString().slice(0, 10)}.csv`,
            toCsv(columns, rows),
        );
    };

    const confirmArchive = async () => {
        setBusy(true);
        try {
            await archive(archiving.id);
            notify.success(t("students.archived"));
        } catch (err) {
            notify.error(errorMessage(t, err));
        } finally {
            setBusy(false);
            setArchiving(null);
        }
    };

    const columns = [
        {
            key: "fullName",
            header: t("students.name"),
            sortValue: (s) => s.fullName,
            render: (s) => (
                <Link
                    to={`/students/${s.id}`}
                    className="flex items-center gap-2 font-medium text-primary hover:underline"
                >
                    <StudentAvatar name={s.fullName} size={32} />
                    <span>{s.fullName}</span>
                </Link>
            ),
        },
        {
            key: "studentId",
            header: t("students.studentId"),
            sortValue: (s) => s.studentId,
        },
        {
            key: "className",
            header: t("students.class"),
            sortValue: (s) =>
                `${String(classOrder(s.className)).padStart(3, "0")}${s.section ?? ""}`,
            render: classText,
        },

        {
            key: "rollNo",
            header: t("students.roll"),
            sortValue: (s) => s.rollNo,
        },
        {
            key: "gender",
            header: t("students.gender"),
            sortValue: (s) => s.gender,
            render: (s) => t(`students.gender_${s.gender}`),
        },
        {
            key: "type",
            header: t("students.type"),
            render: (s) => (
                <div className="flex flex-wrap gap-1">
                    <Badge>{t(`students.${s.residency}`)}</Badge>
                    {s.isHifz && (
                        <Badge variant="success">{t("students.hifz")}</Badge>
                    )}
                </div>
            ),
        },
        {
            key: "status",
            header: t("students.status"),
            sortValue: (s) => s.status,
            render: (s) => (
                <Badge variant={s.status === "active" ? "success" : "neutral"}>
                    {t(`students.status_${s.status}`)}
                </Badge>
            ),
        },
    ];

    if (canEdit) {
        columns.push({
            key: "actions",
            header: t("students.actions"),
            render: (s) => (
                <div className="flex gap-1">
                    <Link
                        to={`/students/${s.id}/edit`}
                        className={iconLink}
                        aria-label={`${t("students.edit")}: ${s.fullName}`}
                        title={t("students.edit")}
                    >
                        <Pencil size={16} />
                    </Link>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setArchiving(s)}
                        aria-label={`${t("students.archive")}: ${s.fullName}`}
                        title={t("students.archive")}
                    >
                        <Archive size={16} />
                    </Button>
                </div>
            ),
        });
    }

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold">
                        {t("students.title")}
                    </h1>
                    <p className="mt-1 text-text-secondary">
                        {t("students.subtitle")}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {can(PERMISSIONS.REPORTS_DOWNLOAD) && (
                        <Button
                            variant="outline"
                            onClick={exportCsv}
                            disabled={rows.length === 0}
                        >
                            <Download size={16} aria-hidden />{" "}
                            {t("students.export")}
                        </Button>
                    )}
                    {canEdit && (
                        <Link
                            to="/students/new"
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover"
                        >
                            <Plus size={16} aria-hidden /> {t("students.add")}
                        </Link>
                    )}
                </div>
            </div>

            <DataTable
                columns={columns}
                rows={rows}
                loading={loading}
                error={error}
                searchText={(s) =>
                    `${s.fullName} ${s.studentId} ${s.admissionNo ?? ""} ${s.fatherName} ${s.guardianPhone}`
                }
                emptyState={
                    <p className="text-sm text-text-secondary">
                        {t("students.empty")}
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
                            <option value="">{t("students.allClasses")}</option>
                            {classes.map((c) => (
                                <option key={c.key} value={c.key}>
                                    {classLabel(c.key)}
                                </option>
                            ))}
                        </Select>
                        <Select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            aria-label={t("students.status")}
                            className="w-auto"
                        >
                            <option value="">
                                {t("students.allStatuses")}
                            </option>
                            {STUDENT_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {t(`students.status_${s}`)}
                                </option>
                            ))}
                        </Select>
                        <Select
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            aria-label={t("students.type")}
                            className="w-auto"
                        >
                            <option value="">{t("students.allTypes")}</option>
                            <option value="day">{t("students.typeDay")}</option>
                            <option value="residential">
                                {t("students.typeResidential")}
                            </option>
                            <option value="hifz">
                                {t("students.typeHifz")}
                            </option>
                            <option value="nonhifz">
                                {t("students.typeNonHifz")}
                            </option>
                        </Select>
                    </>
                }
            />

            {archiving && (
                <ConfirmDialog
                    danger
                    busy={busy}
                    title={t("students.archive")}
                    message={`${t("students.confirmArchive")} ${archiving.fullName}`}
                    confirmLabel={t("students.archive")}
                    onConfirm={confirmArchive}
                    onCancel={() => setArchiving(null)}
                />
            )}
        </div>
    );
}
