import { useState } from "react";
import { Link } from "react-router-dom";
import { ALLOWED_TRANSITIONS } from "../../../constants/academic.js";
import { useClasses } from "../../../contexts/ClassContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import { formatDate, formatDateTime } from "../../../utils/format.js";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import Textarea from "../../../components/ui/Textarea.jsx";

export const statusVariant = (status) =>
    status === "approved" || status === "enrolled" ? "success"
    : status === "rejected" ? "danger"
    : "neutral";

function Item({ label, value }) {
    return (
        <div>
            <dt className="text-xs text-text-secondary">{label}</dt>
            <dd className="text-sm">{value || "—"}</dd>
        </div>
    );
}

export default function ApplicationDetailModal({
    application: a,
    canManage,
    canEnroll,
    actions,
    onClose,
}) {
    const { t, lang } = useLanguage();
    const notify = useNotify();
    const { classLabel } = useClasses();
    const [note, setNote] = useState("");
    const [score, setScore] = useState(a.testScore ?? "");
    const [busy, setBusy] = useState(false);
    const [scoreError, setScoreError] = useState(null);

    const next = ALLOWED_TRANSITIONS[a.status] ?? [];

    const changeStatus = async (status) => {
        setBusy(true);
        try {
            await actions.setStatus(a.id, status, note);
            notify.success(t("admissions.statusChanged"));
            setNote("");
        } catch (err) {
            notify.error(errorMessage(t, err));
        } finally {
            setBusy(false);
        }
    };

    const saveScore = async (e) => {
        e.preventDefault();
        setScoreError(null);
        setBusy(true);
        try {
            await actions.setTestScore(a.id, score);
            notify.success(t("admissions.scoreSaved"));
        } catch (err) {
            setScoreError(errorMessage(t, err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <Modal
            title={`${a.fullName} · ${a.applicationNo}`}
            onClose={onClose}
            size="lg"
        >
            <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusVariant(a.status)}>
                        {t(`admissions.status_${a.status}`)}
                    </Badge>
                    {a.meritRank && (
                        <Badge>
                            {t("admissions.merit")}: {a.meritRank}
                        </Badge>
                    )}
                </div>

                <dl className="grid gap-3 sm:grid-cols-2">
                    <Item
                        label={t("students.dob")}
                        value={formatDate(a.dob, lang)}
                    />
                    <Item
                        label={t("students.gender")}
                        value={t(`students.gender_${a.gender}`)}
                    />
                    <Item
                        label={t("admissions.appliedClass")}
                        value={classLabel(a.appliedClass)}
                    />
                    <Item
                        label={t("admissions.applicationDate")}
                        value={formatDate(a.applicationDate, lang)}
                    />
                    <Item
                        label={t("students.type")}
                        value={`${t(`students.residency_${a.residency}`)}${a.isHifz ? ` · ${t("students.hifz")}` : ""}`}
                    />
                    <Item
                        label={t("students.fatherName")}
                        value={a.fatherName}
                    />
                    <Item
                        label={t("students.motherName")}
                        value={a.motherName}
                    />
                    <Item
                        label={t("students.guardianPhone")}
                        value={a.guardianPhone}
                    />
                    <Item
                        label={t("students.previousSchool")}
                        value={a.previousSchool}
                    />
                    <Item label={t("students.address")} value={a.address} />
                </dl>

                {canManage && a.status !== "enrolled" && (
                    <form
                        onSubmit={saveScore}
                        noValidate
                        className="space-y-2 border-t border-border pt-4"
                    >
                        <h3 className="font-semibold">
                            {t("admissions.scorePanel")}
                        </h3>
                        <div className="flex flex-wrap items-end gap-2">
                            <div className="w-40">
                                <FormField
                                    id="testScore"
                                    label={t("admissions.testScore")}
                                >
                                    <Input
                                        id="testScore"
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        value={score}
                                        onChange={(e) =>
                                            setScore(e.target.value)
                                        }
                                    />
                                </FormField>
                            </div>
                            <Button
                                type="submit"
                                variant="outline"
                                disabled={busy}
                            >
                                {t("admissions.saveScore")}
                            </Button>
                        </div>
                        <p className="text-xs text-muted">
                            {t("admissions.scoreHint")}
                        </p>
                        {scoreError && (
                            <p role="alert" className="text-sm text-danger">
                                {scoreError}
                            </p>
                        )}
                    </form>
                )}

                {canManage && a.status !== "enrolled" && (
                    <div className="space-y-2 border-t border-border pt-4">
                        <h3 className="font-semibold">
                            {t("admissions.decision")}
                        </h3>
                        {next.length > 0 ?
                            <>
                                <FormField
                                    id="decisionNote"
                                    label={t("admissions.note")}
                                >
                                    <Textarea
                                        id="decisionNote"
                                        rows={2}
                                        value={note}
                                        maxLength={500}
                                        onChange={(e) =>
                                            setNote(e.target.value)
                                        }
                                    />
                                </FormField>
                                <div className="flex flex-wrap gap-2">
                                    {next.map((status) => (
                                        <Button
                                            key={status}
                                            variant={
                                                status === "rejected" ? "danger"
                                                : status === "approved" ?
                                                    "primary"
                                                :   "outline"
                                            }
                                            disabled={busy}
                                            onClick={() => changeStatus(status)}
                                        >
                                            {t(`admissions.act_${status}`)}
                                        </Button>
                                    ))}
                                </div>
                            </>
                        :   <p className="text-sm text-text-secondary">
                                {t("admissions.noActions")}
                            </p>
                        }
                    </div>
                )}

                {a.status === "approved" && canManage && (
                    <div className="border-t border-border pt-4">
                        {canEnroll ?
                            <Link
                                to={`/students/new?application=${a.id}`}
                                className="inline-flex h-10 items-center rounded-control bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover"
                            >
                                {t("admissions.enroll")}
                            </Link>
                        :   <p className="text-sm text-text-secondary">
                                {t("admissions.noEnrollPermission")}
                            </p>
                        }
                    </div>
                )}

                {a.status === "enrolled" && a.studentRef && (
                    <div className="border-t border-border pt-4 text-sm">
                        <p className="mb-2 text-text-secondary">
                            {t("admissions.enrolledAs")}
                        </p>
                        <Link
                            to={`/students/${a.studentRef}`}
                            className="text-primary underline"
                        >
                            {t("admissions.openStudent")}
                        </Link>
                    </div>
                )}

                <div className="border-t border-border pt-4">
                    <h3 className="mb-2 font-semibold">
                        {t("admissions.history")}
                    </h3>
                    <ul className="space-y-2 text-sm">
                        {[...a.decisionHistory].reverse().map((h) => (
                            <li key={h.at + h.status}>
                                <span className="font-medium">
                                    {t(`admissions.status_${h.status}`)}
                                </span>{" "}
                                <span className="text-text-secondary">
                                    · {formatDateTime(h.at, lang)} · {h.byName}
                                </span>
                                {h.note && (
                                    <p className="text-text-secondary">
                                        {h.note}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </Modal>
    );
}
