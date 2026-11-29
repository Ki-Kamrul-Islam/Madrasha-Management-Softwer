import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { GENDERS, RESIDENCY } from "../../../constants/academic.js";
import { useClasses } from "../../../contexts/ClassContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import Button from "../../../components/ui/Button.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import Select from "../../../components/ui/Select.jsx";
import Textarea from "../../../components/ui/Textarea.jsx";
import {
    applicationDefaults,
    applicationSchema,
} from "../schemas/applicationSchema.js";

export default function ApplicationFormModal({
    application,
    onSubmit,
    onClose,
}) {
    const { t } = useLanguage();
    const { classes, classLabel } = useClasses();
    const isEdit = Boolean(application);
    const [formError, setFormError] = useState(null);
    const defaults = applicationDefaults();
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(applicationSchema),
        defaultValues:
            application ?
                Object.fromEntries(
                    Object.keys(defaults).map((k) => [
                        k,
                        application[k] ?? defaults[k],
                    ]),
                )
            :   defaults,
    });

    const field = (name, label, props = {}) => (
        <FormField
            key={name}
            id={name}
            label={label}
            error={errors[name]?.message}
        >
            <Input id={name} {...props} {...register(name)} />
        </FormField>
    );
    const select = (name, label, options) => (
        <FormField
            key={name}
            id={name}
            label={label}
            error={errors[name]?.message}
        >
            <Select id={name} {...register(name)}>
                <option value="">{t("students.choose")}</option>
                {options.map(([value, text]) => (
                    <option key={value} value={value}>
                        {text}
                    </option>
                ))}
            </Select>
        </FormField>
    );

    const submit = handleSubmit(async (values) => {
        setFormError(null);
        try {
            await onSubmit(values);
        } catch (err) {
            setFormError(errorMessage(t, err));
        }
    });

    return (
        <Modal
            title={isEdit ? t("admissions.edit") : t("admissions.add")}
            onClose={onClose}
            size="lg"
        >
            <form onSubmit={submit} noValidate className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    {field("fullName", t("students.fullName"), {
                        autoFocus: true,
                    })}
                    {field("dob", t("students.dob"), { type: "date" })}
                    {select(
                        "gender",
                        t("students.gender"),
                        GENDERS.map((g) => [g, t(`students.gender_${g}`)]),
                    )}
                    {select(
                        "appliedClass",
                        t("admissions.appliedClass"),
                        classes.map((c) => [c.key, classLabel(c.key)]),
                    )}
                    {field("applicationDate", t("admissions.applicationDate"), {
                        type: "date",
                    })}
                    {select(
                        "residency",
                        t("students.type"),
                        RESIDENCY.map((r) => [r, t(`students.residency_${r}`)]),
                    )}
                    {field("fatherName", t("students.fatherName"))}
                    {field("motherName", t("students.motherName"))}
                    {field("guardianPhone", t("students.guardianPhone"), {
                        type: "tel",
                    })}
                    {field("previousSchool", t("students.previousSchool"))}
                    <div className="sm:col-span-2">
                        <FormField
                            id="address"
                            label={t("students.address")}
                            error={errors.address?.message}
                        >
                            <Textarea
                                id="address"
                                rows={2}
                                {...register("address")}
                            />
                        </FormField>
                    </div>
                    <label className="flex items-center gap-2 text-sm sm:col-span-2">
                        <input
                            type="checkbox"
                            className="accent-[rgb(var(--color-primary))]"
                            {...register("isHifz")}
                        />
                        {t("students.isHifz")}
                    </label>
                </div>
                {formError && (
                    <p role="alert" className="text-sm text-danger">
                        {formError}
                    </p>
                )}
                <div className="flex justify-end gap-2">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={isSubmitting}
                    >
                        {t("common.cancel")}
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {t("common.save")}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
