import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Archive, Pencil } from "lucide-react";
import { STUDENT_STATUSES } from "../../../constants/academic.js";
import { PERMISSIONS } from "../../../constants/permissions.js";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useClasses } from "../../../contexts/ClassContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import { formatDate, formatDateTime } from "../../../utils/format.js";
import { cn } from "../../../utils/cn.js";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";
import Card from "../../../components/ui/Card.jsx";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import Select from "../../../components/ui/Select.jsx";
import StudentAvatar from "../components/StudentAvatar.jsx";
import StudentDocuments from "../components/StudentDocuments.jsx";
import { useStudent } from "../hooks/useStudent.js";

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

export default function StudentProfilePage() {
    const { id } = useParams();
    const { t, lang } = useLanguage();
    const { can } = useAuth();
    const notify = useNotify();
    const navigate = useNavigate();
    const { classLabel } = useClasses();
    const {
        student: s,
        photo,
        documents,
        loading,
        error,
        actions,
    } = useStudent(id);
    const canEdit = can(PERMISSIONS.STUDENTS_EDIT);
    const canMedical = can(PERMISSIONS.MEDICAL_VIEW);

    const [tab, setTab] = useState("profile");
    const [pendingStatus, setPendingStatus] = useState(null);
    const [archiving, setArchiving] = useState(false);
    const [busy, setBusy] = useState(false);

    if (loading)
        return <div className="h-64 animate-pulse rounded-panel bg-border" />;
    if (error || !s) {
        return (
            <div className="space-y-3">
                <p
                    role="alert"
                    className="rounded-panel border border-danger p-4 text-sm text-danger"
                >
                    {t("students.notFound")}
                </p>
                <Link to="/students" className="text-primary underline">
                    {t("students.back")}
                </Link>
            </div>
        );
    }

    const run = async (fn, successKey, after) => {
        setBusy(true);
        try {
            await fn();
            notify.success(t(successKey));
            after?.();
        } catch (err) {
            notify.error(errorMessage(t, err));
        } finally {
            setBusy(false);
            setPendingStatus(null);
            setArchiving(false);
        }
    };

    const classText = `${classLabel(s.className)}${s.section ? ` · ${s.section}` : ""}`;
    const tabs = [
        ["profile", t("students.tabProfile")],
        ["documents", t("students.tabDocuments")],
        ["history", t("students.tabHistory")],
    ];

    return (
        <div className="space-y-5">
            <Link to="/students" className="text-sm text-primary underline">
                {t("students.back")}
            </Link>

            <Card className="flex flex-wrap items-center gap-4">
                <StudentAvatar name={s.fullName} src={photo} size={72} />
                <div className="min-w-0 flex-1">
                    <h1 className="truncate text-2xl font-semibold">
                        {s.fullName}
                    </h1>
                    <p className="text-sm text-text-secondary">
                        {s.studentId} · {classText}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                        <Badge
                            variant={
                                s.status === "active" ? "success" : "neutral"
                            }
                        >
                            {t(`students.status_${s.status}`)}
                        </Badge>
                        <Badge>{t(`students.${s.residency}`)}</Badge>
                        {s.isHifz && (
                            <Badge variant="success">
                                {t("students.hifz")}
                            </Badge>
                        )}
                    </div>
                </div>
                {canEdit && (
                    <div className="flex flex-wrap items-center gap-2">
                        <Select
                            value={s.status}
                            onChange={(e) => setPendingStatus(e.target.value)}
                            aria-label={t("students.changeStatus")}
                            className="w-auto"
                        >
                            {STUDENT_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                    {t(`students.status_${st}`)}
                                </option>
                            ))}
                        </Select>
                        <Link
                            to={`/students/${s.id}/edit`}
                            className="inline-flex h-10 items-center gap-2 rounded-control border border-border px-4 text-sm font-medium hover:bg-primary-soft"
                        >
                            <Pencil size={16} aria-hidden />{" "}
                            {t("students.edit")}
                        </Link>
                        <Button
                            variant="outline"
                            onClick={() => setArchiving(true)}
                        >
                            <Archive size={16} aria-hidden />{" "}
                            {t("students.archive")}
                        </Button>
                    </div>
                )}
            </Card>

            <div
                role="tablist"
                aria-label={s.fullName}
                className="flex gap-1 border-b border-border"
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
                            "-mb-px border-b-2 px-4 py-2 text-sm font-medium",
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
                        <Section title={t("students.secPersonal")}>
                            <Item
                                label={t("students.dob")}
                                value={formatDate(s.dob, lang)}
                            />
                            <Item
                                label={t("students.gender")}
                                value={t(`students.gender_${s.gender}`)}
                            />
                            <Item
                                label={t("students.bloodGroup")}
                                value={s.bloodGroup}
                            />
                            <Item
                                label={t("students.address")}
                                value={s.address}
                            />
                        </Section>
                        <Section title={t("students.secGuardian")}>
                            <Item
                                label={t("students.fatherName")}
                                value={s.fatherName}
                            />
                            <Item
                                label={t("students.fatherPhone")}
                                value={s.fatherPhone}
                            />
                            <Item
                                label={t("students.fatherOccupation")}
                                value={s.fatherOccupation}
                            />
                            <Item
                                label={t("students.motherName")}
                                value={s.motherName}
                            />
                            <Item
                                label={t("students.motherPhone")}
                                value={s.motherPhone}
                            />
                            <Item
                                label={t("students.guardianName")}
                                value={s.guardianName}
                            />
                            <Item
                                label={t("students.guardianRelation")}
                                value={s.guardianRelation}
                            />
                            <Item
                                label={t("students.guardianPhone")}
                                value={s.guardianPhone}
                            />
                            <Item
                                label={t("students.emergencyName")}
                                value={s.emergencyName}
                            />
                            <Item
                                label={t("students.emergencyPhone")}
                                value={s.emergencyPhone}
                            />
                        </Section>
                        <Section title={t("students.secClass")}>
                            <Item
                                label={t("students.className")}
                                value={classText}
                            />
                            <Item
                                label={t("students.rollNo")}
                                value={s.rollNo}
                            />
                            <Item
                                label={t("students.admissionNo")}
                                value={s.admissionNo}
                            />
                            <Item
                                label={t("students.session")}
                                value={s.session}
                            />
                        </Section>
                        <Section title={t("students.secPrevious")}>
                            <Item
                                label={t("students.previousSchool")}
                                value={s.previousSchool}
                            />
                        </Section>
                        {canMedical && (
                            <Section title={t("students.secMedical")}>
                                <Item
                                    label={t("students.allergies")}
                                    value={s.allergies}
                                />
                                <Item
                                    label={t("students.medicalNotes")}
                                    value={s.medicalNotes}
                                />
                            </Section>
                        )}
                    </>
                )}

                {tab === "documents" && (
                    <StudentDocuments
                        documents={documents}
                        canEdit={canEdit}
                        canMedical={canMedical}
                        onAdd={actions.addDocument}
                        onRemove={actions.removeDocument}
                    />
                )}

                {tab === "history" && (
                    <>
                        <Card>
                            <h3 className="mb-3 font-semibold">
                                {t("students.historyPast")}
                            </h3>
                            <p className="mb-2 text-sm">
                                <span className="text-text-secondary">
                                    {t("students.historyCurrent")}:
                                </span>{" "}
                                {classText} · {s.session}
                            </p>
                            {(s.academicHistory ?? []).length === 0 ?
                                <p className="text-sm text-text-secondary">
                                    {t("students.historyNone")}
                                </p>
                            :   <ul className="space-y-2 text-sm">
                                    {[...s.academicHistory]
                                        .reverse()
                                        .map((h) => (
                                            <li key={h.changedAt}>
                                                {classLabel(h.className)}
                                                {h.section ?
                                                    ` · ${h.section}`
                                                :   ""}{" "}
                                                · {h.session}{" "}
                                                <span className="text-text-secondary">
                                                    ({t("students.until")}{" "}
                                                    {formatDateTime(
                                                        h.changedAt,
                                                        lang,
                                                    )}
                                                    )
                                                </span>
                                            </li>
                                        ))}
                                </ul>
                            }
                        </Card>
                        {(s.statusHistory ?? []).length > 0 && (
                            <Card>
                                <h3 className="mb-3 font-semibold">
                                    {t("students.statusHistory")}
                                </h3>
                                <ul className="space-y-2 text-sm">
                                    {[...s.statusHistory].reverse().map((h) => (
                                        <li key={h.at}>
                                            {t(`students.status_${h.status}`)}{" "}
                                            <span className="text-text-secondary">
                                                ({formatDateTime(h.at, lang)})
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </Card>
                        )}
                    </>
                )}
            </div>

            {pendingStatus && (
                <ConfirmDialog
                    busy={busy}
                    title={t("students.changeStatus")}
                    message={`${t("students.confirmStatus")} ${s.fullName} → ${t(`students.status_${pendingStatus}`)}`}
                    onConfirm={() =>
                        run(
                            () => actions.setStatus(pendingStatus),
                            "students.statusChanged",
                        )
                    }
                    onCancel={() => setPendingStatus(null)}
                />
            )}
            {archiving && (
                <ConfirmDialog
                    danger
                    busy={busy}
                    title={t("students.archive")}
                    message={`${t("students.confirmArchive")} ${s.fullName}`}
                    confirmLabel={t("students.archive")}
                    onConfirm={() =>
                        run(actions.archive, "students.archived", () =>
                            navigate("/students"),
                        )
                    }
                    onCancel={() => setArchiving(false)}
                />
            )}
        </div>
    );
}
