import { useState } from "react";
import { EMPLOYEE_STATUSES } from "../../../constants/employees.js";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import { todayStr } from "../../../utils/date.js";
import Button from "../../../components/ui/Button.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import Select from "../../../components/ui/Select.jsx";
import Textarea from "../../../components/ui/Textarea.jsx";

export default function EmployeeStatusModal({ employee, onSubmit, onClose }) {
    const { t } = useLanguage();
    const options = EMPLOYEE_STATUSES.filter((s) => s !== employee.status);
    const [status, setStatus] = useState(options[0]);
    const [exitDate, setExitDate] = useState(todayStr());
    const [reason, setReason] = useState("");
    const [busy, setBusy] = useState(false);
    const [formError, setFormError] = useState(null);
    const leaving = status !== "active";

    const submit = async (e) => {
        e.preventDefault();
        setFormError(null);
        if (leaving && !exitDate) return setFormError(t("validation.required"));
        setBusy(true);
        try {
            await onSubmit({
                status,
                exitDate: leaving ? exitDate : "",
                exitReason: leaving ? reason : "",
            });
        } catch (err) {
            setFormError(errorMessage(t, err));
            setBusy(false);
        }
    };

    return (
        <Modal
            title={`${t("employees.statusTitle")}: ${employee.fullName}`}
            onClose={onClose}
        >
            <form onSubmit={submit} noValidate className="space-y-3">
                <FormField id="newStatus" label={t("employees.newStatus")}>
                    <Select
                        id="newStatus"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        {options.map((s) => (
                            <option key={s} value={s}>
                                {t(`employees.status_${s}`)}
                            </option>
                        ))}
                    </Select>
                </FormField>
                {leaving && (
                    <>
                        <FormField
                            id="exitDate"
                            label={t("employees.exitDate")}
                        >
                            <Input
                                id="exitDate"
                                type="date"
                                min={employee.joiningDate}
                                max={todayStr()}
                                value={exitDate}
                                onChange={(e) => setExitDate(e.target.value)}
                            />
                        </FormField>
                        <FormField
                            id="exitReason"
                            label={t("employees.exitReason")}
                        >
                            <Textarea
                                id="exitReason"
                                rows={2}
                                maxLength={500}
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                            />
                        </FormField>
                    </>
                )}
                {formError && (
                    <p role="alert" className="text-sm text-danger">
                        {formError}
                    </p>
                )}
                <div className="flex justify-end gap-2 pt-2">
                    <Button variant="outline" onClick={onClose} disabled={busy}>
                        {t("common.cancel")}
                    </Button>
                    <Button
                        type="submit"
                        variant={leaving ? "danger" : "primary"}
                        disabled={busy}
                    >
                        {t("ui.confirm")}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
