import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Archive, Pencil, UserCog } from "lucide-react";
import { EMPLOYEE_DOCUMENT_TYPES } from "../../../constants/employees.js";
import { PERMISSIONS } from "../../../constants/permissions.js";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import { cn } from "../../../utils/cn.js";
import { formatDate, formatDateTime } from "../../../utils/format.js";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";
import Card from "../../../components/ui/Card.jsx";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import DocumentManager from "../../../components/common/DocumentManager.jsx";
import StudentAvatar from "../../students/components/StudentAvatar.jsx";
import EmployeeAttendanceTab from "../components/EmployeeAttendanceTab.jsx";
import EmployeeStatusModal from "../components/EmployeeStatusModal.jsx";
import { useEmployee } from "../hooks/useEmployee.js";
import { statusVariant } from "./EmployeesPage.jsx";

function Item({ label, value }) {
    return (
        <div>
            <dt className="text-xs text-text-secondary">{label}</dt>
            <dd className="text-sm">{value || "—"}</dd>
        </div>
    );
}

function Section({ title, children }) {
    return (
        <Card>
            <h3 className="mb-3 font-semibold">{title}</h3>
            <dl className="grid gap-3 sm:grid-cols-2">{children}</dl>
        </Card>
    );
}

export default function EmployeeProfilePage({ type }) {
    const { id } = useParams();
    const base = type === "teacher" ? "/teachers" : "/staff";
    const { t, lang } = useLanguage();
    const { can } = useAuth();
    const notify = useNotify();
    const navigate = useNavigate();
    const {
        employee: e,
        photo,
        documents,
        loading,
        error,
        actions,
    } = useEmployee(id);
    const canManage = can(PERMISSIONS.EMPLOYEES_MANAGE);
    const canAttendance = can(PERMISSIONS.EMPLOYEES_ATTENDANCE);

    const [tab, setTab] = useState("profile");
    const [statusOpen, setStatusOpen] = useState(false);
    const [archiving, setArchiving] = useState(false);
    const [busy, setBusy] = useState(false);

    if (loading)
        return <div className="h-64 animate-pulse rounded-panel bg-border" />;
    if (error || !e || e.employeeType !== type) {
        return (
            <div className="space-y-3">
                <p
                    role="alert"
                    className="rounded-panel border border-danger p-4 text-sm text-danger"
                >
                    {t("employees.notFound")}
                </p>
                <Link to={base} className="text-primary underline">
                    {t(`employees.back_${type}`)}
                </Link>
            </div>
        );
    }

    const confirmArchive = async () => {
        setBusy(true);
        try {
            await actions.archive();
            notify.success(t("employees.archived"));
            navigate(base);
        } catch (err) {
            notify.error(errorMessage(t, err));
            setBusy(false);
            setArchiving(false);
        }
    };

    const tabs = [
        ["profile", t("employees.tabProfile")],
        ["documents", t("employees.tabDocuments")],
        ...(canAttendance ?
            [["attendance", t("employees.tabAttendance")]]
        :   []),
        ["history", t("employees.tabHistory")],
    ];

    return (
        <div className="space-y-5">
            <Link to={base} className="text-sm text-primary underline">
                {t(`employees.back_${type}`)}
            </Link>

            <Card className="flex flex-wrap items-center gap-4">
                <StudentAvatar name={e.fullName} src={photo} size={72} />
                <div className="min-w-0 flex-1">
                    <h1 className="truncate text-2xl font-semibold">
                        {e.fullName}
                    </h1>
                    <p className="text-sm text-text-secondary">
                        {e.employeeId} · {e.designation}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                        <Badge variant={statusVariant(e.status)}>
                            {t(`employees.status_${e.status}`)}
                        </Badge>
                        <Badge>{t(`employees.emp_${e.employmentType}`)}</Badge>
                        {e.isHifzUstad && (
                            <Badge variant="success">
                                {t("employees.hifzUstad")}
                            </Badge>
                        )}
                    </div>
                </div>
                {canManage && (
                    <div className="flex flex-wrap gap-2">
                        <Link
                            to={`${base}/${e.id}/edit`}
                            className="inline-flex h-10 items-center gap-2 rounded-control border border-border px-4 text-sm font-medium hover:bg-primary-soft"
                        >
                            <Pencil size={16} aria-hidden />{" "}
                            {t("employees.edit")}
                        </Link>
                        <Button
                            variant="outline"
                            onClick={() => setStatusOpen(true)}
                        >
                            <UserCog size={16} aria-hidden />{" "}
                            {t("employees.changeStatus")}
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => setArchiving(true)}
                        >
                            <Archive size={16} aria-hidden />{" "}
                            {t("employees.archive")}
                        </Button>
                    </div>
                )}
            </Card>

            <div
                role="tablist"
                aria-label={e.fullName}
                className="flex gap-1 overflow-x-auto border-b border-border"
            >
                {tabs.map(([key, label]) => (
                    <button
                        key={key}
                        role="tab"
                        type="button"
                        id={`tab-${key}`}
                        aria-selected={tab === key}
                        aria-controls={`panel-${key}`}
                        onClick={() => setTab(key)}
                        className={cn(
                            "-mb-px whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium",
                            tab === key ?
                                "border-primary text-primary"
                            :   "border-transparent text-text-secondary hover:text-primary",
                        )}
                    >
                        {label}
                    </button>
                ))}
            </div>

            <div
                role="tabpanel"
                id={`panel-${tab}`}
                aria-labelledby={`tab-${tab}`}
                className="space-y-4"
            >
                {tab === "profile" && (
                    <>
                        <Section title={t("employees.secPersonal")}>
                            <Item
                                label={t("students.dob")}
                                value={formatDate(e.dob, lang)}
                            />
                            <Item
                                label={t("students.gender")}
                                value={t(`students.gender_${e.gender}`)}
                            />
                            <Item
                                label={t("students.bloodGroup")}
                                value={e.bloodGroup}
                            />
                            <Item
                                label={t("employees.phone")}
                                value={e.phone}
                            />
                            <Item
                                label={t("employees.email")}
                                value={e.email}
                            />
                            <Item
                                label={t("students.address")}
                                value={e.address}
                            />
                        </Section>
                        <Section title={t("employees.secJob")}>
                            <Item
                                label={t("employees.designation")}
                                value={e.designation}
                            />
                            <Item
                                label={t("employees.department")}
                                value={e.department}
                            />
                            {type === "teacher" && (
                                <Item
                                    label={t("employees.subjects")}
                                    value={e.subjects}
                                />
                            )}
                            <Item
                                label={t("employees.employmentType")}
                                value={t(`employees.emp_${e.employmentType}`)}
                            />
                            <Item
                                label={t("employees.joiningDate")}
                                value={formatDate(e.joiningDate, lang)}
                            />
                            {e.status !== "active" && (
                                <Item
                                    label={t("employees.exitInfo")}
                                    value={`${formatDate(e.exitDate, lang)}${e.exitReason ? ` · ${e.exitReason}` : ""}`}
                                />
                            )}
                        </Section>
                        <Section title={t("employees.secQualification")}>
                            <Item
                                label={t("employees.qualification")}
                                value={e.qualification}
                            />
                            <Item
                                label={t("employees.experienceYears")}
                                value={e.experienceYears}
                            />
                            <Item
                                label={t("employees.previousInstitution")}
                                value={e.previousInstitution}
                            />
                        </Section>
                        <Section title={t("employees.secEmergency")}>
                            <Item
                                label={t("students.emergencyName")}
                                value={e.emergencyName}
                            />
                            <Item
                                label={t("students.emergencyPhone")}
                                value={e.emergencyPhone}
                            />
                        </Section>
                    </>
                )}

                {tab === "documents" && (
                    <DocumentManager
                        documents={documents}
                        types={EMPLOYEE_DOCUMENT_TYPES}
                        typeLabel={(d) => t(`employees.doc_${d}`)}
                        canEdit={canManage}
                        onAdd={actions.addDocument}
                        onRemove={actions.removeDocument}
                    />
                )}

                {tab === "attendance" && canAttendance && (
                    <EmployeeAttendanceTab employeeRef={e.id} />
                )}

                {tab === "history" && (
                    <Card>
                        <h3 className="mb-3 font-semibold">
                            {t("employees.statusHistory")}
                        </h3>
                        {(e.statusHistory ?? []).length === 0 ?
                            <p className="text-sm text-text-secondary">
                                {t("employees.noHistory")}
                            </p>
                        :   <ul className="space-y-2 text-sm">
                                {[...e.statusHistory].reverse().map((h) => (
                                    <li key={h.at}>
                                        <span className="font-medium">
                                            {t(`employees.status_${h.status}`)}
                                        </span>{" "}
                                        <span className="text-text-secondary">
                                            · {formatDateTime(h.at, lang)} ·{" "}
                                            {h.byName}
                                            {h.exitDate ?
                                                ` · ${formatDate(h.exitDate, lang)}`
                                            :   ""}
                                        </span>
                                        {h.reason && (
                                            <p className="text-text-secondary">
                                                {h.reason}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        }
                    </Card>
                )}
            </div>

            {statusOpen && (
                <EmployeeStatusModal
                    employee={e}
                    onClose={() => setStatusOpen(false)}
                    onSubmit={async (payload) => {
                        await actions.setStatus(payload);
                        notify.success(t("employees.statusChanged"));
                        setStatusOpen(false);
                    }}
                />
            )}
            {archiving && (
                <ConfirmDialog
                    danger
                    busy={busy}
                    title={t("employees.archive")}
                    message={`${t("employees.confirmArchive")} ${e.fullName}`}
                    confirmLabel={t("employees.archive")}
                    onConfirm={confirmArchive}
                    onCancel={() => setArchiving(false)}
                />
            )}
        </div>
    );
}
