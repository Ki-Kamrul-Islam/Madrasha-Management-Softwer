import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Archive, Download, Pencil, Plus } from "lucide-react";
import {
    EMPLOYEE_STATUSES,
    EMPLOYMENT_TYPES,
} from "../../../constants/employees.js";
import { PERMISSIONS } from "../../../constants/permissions.js";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import { downloadCsv, toCsv } from "../../../utils/csv.js";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import Select from "../../../components/ui/Select.jsx";
import DataTable from "../../../components/common/DataTable.jsx";
import StudentAvatar from "../../students/components/StudentAvatar.jsx";
import { useEmployees } from "../hooks/useEmployees.js";

const iconLink =
    "inline-flex h-9 w-9 items-center justify-center rounded-control text-text-secondary hover:bg-primary-soft hover:text-primary";
export const statusVariant = (s) =>
    s === "active" ? "success"
    : s === "terminated" ? "danger"
    : "neutral";

// type: "teacher" | "staff" — একই পাতা দুই রুটে ব্যবহার হয়
export default function EmployeesPage({ type }) {
    const { t } = useLanguage();
    const { can } = useAuth();
    const notify = useNotify();
    const { employees, loading, error, archive } = useEmployees(type);
    const base = type === "teacher" ? "/teachers" : "/staff";
    const canManage = can(PERMISSIONS.EMPLOYEES_MANAGE);

    const [statusFilter, setStatusFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [archiving, setArchiving] = useState(null);
    const [busy, setBusy] = useState(false);

    const rows = useMemo(
        () =>
            employees.filter(
                (e) =>
                    (!statusFilter || e.status === statusFilter) &&
                    (!typeFilter || e.employmentType === typeFilter),
            ),
        [employees, statusFilter, typeFilter],
    );
    const detail = (e) => (type === "teacher" ? e.subjects : e.department);

    const exportCsv = () => {
        const columns = [
            { header: t("employees.employeeId"), value: (e) => e.employeeId },
            { header: t("students.fullName"), value: (e) => e.fullName },
            { header: t("employees.designation"), value: (e) => e.designation },
            {
                header: t(
                    type === "teacher" ? "employees.subjects" : (
                        "employees.department"
                    ),
                ),
                value: detail,
            },
            { header: t("employees.phone"), value: (e) => e.phone },
            {
                header: t("employees.employmentType"),
                value: (e) => t(`employees.emp_${e.employmentType}`),
            },
            { header: t("employees.joiningDate"), value: (e) => e.joiningDate },
            {
                header: t("employees.status"),
                value: (e) => t(`employees.status_${e.status}`),
            },
        ];
        downloadCsv(
            `${type}-${new Date().toISOString().slice(0, 10)}.csv`,
            toCsv(columns, rows),
        );
    };

    const confirmArchive = async () => {
        setBusy(true);
        try {
            await archive(archiving.id);
            notify.success(t("employees.archived"));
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
            header: t("employees.name"),
            sortValue: (e) => e.fullName,
            render: (e) => (
                <Link
                    to={`${base}/${e.id}`}
                    className="flex items-center gap-2 font-medium text-primary hover:underline"
                >
                    <StudentAvatar name={e.fullName} size={32} />
                    <span>{e.fullName}</span>
                </Link>
            ),
        },
        {
            key: "employeeId",
            header: t("employees.employeeId"),
            sortValue: (e) => e.employeeId,
        },
        {
            key: "designation",
            header: t("employees.designation"),
            sortValue: (e) => e.designation,
            render: (e) => (
                <span className="flex flex-wrap items-center gap-1">
                    {e.designation}
                    {e.isHifzUstad && (
                        <Badge variant="success">
                            {t("employees.hifzUstad")}
                        </Badge>
                    )}
                </span>
            ),
        },
        {
            key: "detail",
            header: t(
                type === "teacher" ? "employees.subjects" : (
                    "employees.department"
                ),
            ),
            sortValue: (e) => detail(e) ?? "",
            render: (e) => detail(e) || "—",
        },
        {
            key: "phone",
            header: t("employees.phone"),
            sortValue: (e) => e.phone,
        },
        {
            key: "employmentType",
            header: t("employees.employmentType"),
            sortValue: (e) => e.employmentType,
            render: (e) => t(`employees.emp_${e.employmentType}`),
        },
        {
            key: "status",
            header: t("employees.status"),
            sortValue: (e) => e.status,
            render: (e) => (
                <Badge variant={statusVariant(e.status)}>
                    {t(`employees.status_${e.status}`)}
                </Badge>
            ),
        },
    ];

    if (canManage) {
        columns.push({
            key: "actions",
            header: t("employees.actions"),
            render: (e) => (
                <div className="flex gap-1">
                    <Link
                        to={`${base}/${e.id}/edit`}
                        className={iconLink}
                        aria-label={`${t("employees.edit")}: ${e.fullName}`}
                        title={t("employees.edit")}
                    >
                        <Pencil size={16} />
                    </Link>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setArchiving(e)}
                        aria-label={`${t("employees.archive")}: ${e.fullName}`}
                        title={t("employees.archive")}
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
                        {t(`employees.title_${type}`)}
                    </h1>
                    <p className="mt-1 text-text-secondary">
                        {t(`employees.subtitle_${type}`)}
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
                            {t("employees.export")}
                        </Button>
                    )}
                    {canManage && (
                        <Link
                            to={`${base}/new`}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover"
                        >
                            <Plus size={16} aria-hidden />{" "}
                            {t(`employees.add_${type}`)}
                        </Link>
                    )}
                </div>
            </div>

            <DataTable
                columns={columns}
                rows={rows}
                loading={loading}
                error={error}
                searchText={(e) =>
                    `${e.fullName} ${e.employeeId} ${e.designation} ${e.phone} ${detail(e) ?? ""}`
                }
                emptyState={
                    <p className="text-sm text-text-secondary">
                        {t(`employees.empty_${type}`)}
                    </p>
                }
                filters={
                    <>
                        <Select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            aria-label={t("employees.status")}
                            className="w-auto"
                        >
                            <option value="">
                                {t("employees.allStatuses")}
                            </option>
                            {EMPLOYEE_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {t(`employees.status_${s}`)}
                                </option>
                            ))}
                        </Select>
                        <Select
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            aria-label={t("employees.employmentType")}
                            className="w-auto"
                        >
                            <option value="">
                                {t("employees.allEmploymentTypes")}
                            </option>
                            {EMPLOYMENT_TYPES.map((s) => (
                                <option key={s} value={s}>
                                    {t(`employees.emp_${s}`)}
                                </option>
                            ))}
                        </Select>
                    </>
                }
            />

            {archiving && (
                <ConfirmDialog
                    danger
                    busy={busy}
                    title={t("employees.archive")}
                    message={`${t("employees.confirmArchive")} ${archiving.fullName}`}
                    confirmLabel={t("employees.archive")}
                    onConfirm={confirmArchive}
                    onCancel={() => setArchiving(null)}
                />
            )}
        </div>
    );
}
