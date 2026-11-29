import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BLOOD_GROUPS, GENDERS } from "../../../constants/academic.js";
import { EMPLOYMENT_TYPES } from "../../../constants/employees.js";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import Button from "../../../components/ui/Button.jsx";
import Card from "../../../components/ui/Card.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import Select from "../../../components/ui/Select.jsx";
import Textarea from "../../../components/ui/Textarea.jsx";
import PhotoField from "../../students/components/PhotoField.jsx";
import { useEmployee } from "../hooks/useEmployee.js";
import { useEmployeeMutations } from "../hooks/useEmployees.js";
import { employeeDefaults, employeeSchema } from "../schemas/employeeSchema.js";

function EmployeeForm({
    type,
    initial,
    initialPhoto,
    isEdit,
    onSubmit,
    cancelTo,
}) {
    const { t } = useLanguage();
    const [formError, setFormError] = useState(null);
    const [photo, setPhoto] = useState(undefined); // undefined = অপরিবর্তিত, null = সরানো, string = নতুন
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(employeeSchema),
        defaultValues: initial,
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
            await onSubmit({
                ...values,
                ...(photo !== undefined && { photo }),
            });
        } catch (err) {
            setFormError(errorMessage(t, err));
        }
    });

    const grid = "grid gap-4 sm:grid-cols-2";

    return (
        <form onSubmit={submit} noValidate className="space-y-5">
            <Card>
                <h2 className="mb-4 font-semibold">
                    {t("employees.secPersonal")}
                </h2>
                <div className="mb-4">
                    <PhotoField
                        name={watch("fullName")}
                        value={photo === undefined ? initialPhoto : photo}
                        onChange={setPhoto}
                    />
                </div>
                <div className={grid}>
                    {field("fullName", t("students.fullName"), {
                        autoFocus: !isEdit,
                    })}
                    {field("dob", t("students.dob"), { type: "date" })}
                    {select(
                        "gender",
                        t("students.gender"),
                        GENDERS.map((g) => [g, t(`students.gender_${g}`)]),
                    )}
                    {select(
                        "bloodGroup",
                        t("students.bloodGroup"),
                        BLOOD_GROUPS.map((b) => [b, b]),
                    )}
                    {field("phone", t("employees.phone"), { type: "tel" })}
                    {field("email", t("employees.email"), { type: "email" })}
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
                </div>
            </Card>

            <Card>
                <h2 className="mb-4 font-semibold">{t("employees.secJob")}</h2>
                <div className={grid}>
                    {field("designation", t("employees.designation"))}
                    {field("department", t("employees.department"))}
                    {type === "teacher" &&
                        field("subjects", t("employees.subjects"))}
                    {select(
                        "employmentType",
                        t("employees.employmentType"),
                        EMPLOYMENT_TYPES.map((e) => [
                            e,
                            t(`employees.emp_${e}`),
                        ]),
                    )}
                    {field("joiningDate", t("employees.joiningDate"), {
                        type: "date",
                    })}
                    {type === "teacher" && (
                        <label className="flex items-center gap-2 text-sm sm:col-span-2">
                            <input
                                type="checkbox"
                                className="accent-[rgb(var(--color-primary))]"
                                {...register("isHifzUstad")}
                            />
                            {t("employees.isHifzUstad")}
                        </label>
                    )}
                </div>
            </Card>

            <Card>
                <h2 className="mb-4 font-semibold">
                    {t("employees.secQualification")}
                </h2>
                <div className={grid}>
                    {field("qualification", t("employees.qualification"))}
                    {field("experienceYears", t("employees.experienceYears"), {
                        inputMode: "numeric",
                    })}
                    {field(
                        "previousInstitution",
                        t("employees.previousInstitution"),
                    )}
                </div>
            </Card>

            <Card>
                <h2 className="mb-4 font-semibold">
                    {t("employees.secEmergency")}
                </h2>
                <div className={grid}>
                    {field("emergencyName", t("students.emergencyName"))}
                    {field("emergencyPhone", t("students.emergencyPhone"), {
                        type: "tel",
                    })}
                </div>
            </Card>

            {formError && (
                <p
                    role="alert"
                    className="rounded-panel border border-danger p-3 text-sm text-danger"
                >
                    {formError}
                </p>
            )}

            <div className="flex gap-2">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? t("employees.saving") : t("common.save")}
                </Button>
                <Link
                    to={cancelTo}
                    className="inline-flex h-10 items-center rounded-control border border-border px-4 text-sm font-medium hover:bg-primary-soft"
                >
                    {t("common.cancel")}
                </Link>
            </div>
        </form>
    );
}

export default function EmployeeFormPage({ type }) {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const base = type === "teacher" ? "/teachers" : "/staff";
    const { t } = useLanguage();
    const notify = useNotify();
    const navigate = useNavigate();
    const { create, update } = useEmployeeMutations();
    const { employee, photo, loading, error } = useEmployee(id, {
        withDocuments: false,
        enabled: isEdit,
    });

    const onSubmit = async (data) => {
        const saved =
            isEdit ?
                await update(id, data)
            :   await create({ ...data, employeeType: type });
        notify.success(t(isEdit ? "employees.updated" : "employees.created"));
        navigate(`${base}/${saved.id}`);
    };

    const defaults = employeeDefaults();
    const initial =
        employee ?
            Object.fromEntries(
                Object.keys(defaults).map((k) => [
                    k,
                    employee[k] ?? defaults[k],
                ]),
            )
        :   defaults;
    const wrongType = isEdit && employee && employee.employeeType !== type;

    return (
        <div className="mx-auto max-w-3xl space-y-5">
            <h1 className="text-2xl font-semibold">
                {t(isEdit ? `employees.edit_${type}` : `employees.add_${type}`)}
            </h1>
            {isEdit && loading ?
                <div className="h-64 animate-pulse rounded-panel bg-border" />
            : (isEdit && error) || wrongType ?
                <p
                    role="alert"
                    className="rounded-panel border border-danger p-4 text-sm text-danger"
                >
                    {t("employees.notFound")}
                </p>
            :   <EmployeeForm
                    type={type}
                    initial={initial}
                    initialPhoto={photo}
                    isEdit={isEdit}
                    onSubmit={onSubmit}
                    cancelTo={isEdit ? `${base}/${id}` : base}
                />
            }
        </div>
    );
}
