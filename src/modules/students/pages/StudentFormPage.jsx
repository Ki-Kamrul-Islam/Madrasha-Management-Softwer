import { useState } from "react";
import {
    Link,
    useNavigate,
    useParams,
    useSearchParams,
} from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    BLOOD_GROUPS,
    GENDERS,
    RESIDENCY,
} from "../../../constants/academic.js";
import { PERMISSIONS } from "../../../constants/permissions.js";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useClasses } from "../../../contexts/ClassContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import Button from "../../../components/ui/Button.jsx";
import Card from "../../../components/ui/Card.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import Select from "../../../components/ui/Select.jsx";
import Textarea from "../../../components/ui/Textarea.jsx";
import { useEnrollmentSource } from "../../admissions/hooks/useEnrollmentSource.js";
import PhotoField from "../components/PhotoField.jsx";
import { useStudent } from "../hooks/useStudent.js";
import { useStudentMutations } from "../hooks/useStudents.js";
import { studentDefaults, studentSchema } from "../schemas/studentSchema.js";

function StudentForm({
    initial,
    initialPhoto,
    isEdit,
    canMedical,
    onSubmit,
    cancelTo,
}) {
    const { t } = useLanguage();
    const { classes, classLabel, sectionsOf } = useClasses();
    const [formError, setFormError] = useState(null);
    const [photo, setPhoto] = useState(undefined); // undefined = অপরিবর্তিত, null = সরানো, string = নতুন
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(studentSchema),
        defaultValues: initial,
    });

    // এগুলো সাধারণ ফাংশন (component নয়), তাই টাইপ করার সময় ফোকাস হারায় না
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

    // শ্রেণিতে শাখা তৈরি করা থাকলে তালিকা থেকে বাছাই, না থাকলে লিখে দেওয়া
    const sectionField = () => {
        const names = sectionsOf(watch("className"));
        if (names.length === 0) return field("section", t("students.section"));
        const current = watch("section");
        const options =
            current && !names.includes(current) ? [...names, current] : names;
        return (
            <FormField
                key="section"
                id="section"
                label={t("students.section")}
                error={errors.section?.message}
            >
                <Select id="section" {...register("section")}>
                    <option value="">{t("students.choose")}</option>
                    {options.map((n) => (
                        <option key={n} value={n}>
                            {n}
                        </option>
                    ))}
                </Select>
            </FormField>
        );
    };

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
                    {t("students.secPersonal")}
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
                <h2 className="mb-4 font-semibold">
                    {t("students.secGuardian")}
                </h2>
                <div className={grid}>
                    {field("fatherName", t("students.fatherName"))}
                    {field("fatherPhone", t("students.fatherPhone"), {
                        type: "tel",
                    })}
                    {field("fatherOccupation", t("students.fatherOccupation"))}
                    {field("motherName", t("students.motherName"))}
                    {field("motherPhone", t("students.motherPhone"), {
                        type: "tel",
                    })}
                    {field("guardianName", t("students.guardianName"))}
                    {field("guardianRelation", t("students.guardianRelation"))}
                    {field("guardianPhone", t("students.guardianPhone"), {
                        type: "tel",
                    })}
                    {field("emergencyName", t("students.emergencyName"))}
                    {field("emergencyPhone", t("students.emergencyPhone"), {
                        type: "tel",
                    })}
                </div>
            </Card>

            <Card>
                <h2 className="mb-4 font-semibold">{t("students.secClass")}</h2>
                <div className={grid}>
                    {select(
                        "className",
                        t("students.className"),
                        classes.map((c) => [c.key, classLabel(c.key)]),
                    )}
                    {sectionField()}
                    {field("rollNo", t("students.rollNo"), {
                        inputMode: "numeric",
                    })}
                    {field("admissionNo", t("students.admissionNo"))}
                    {field("session", t("students.session"), {
                        inputMode: "numeric",
                    })}
                    {select(
                        "residency",
                        t("students.type"),
                        RESIDENCY.map((r) => [r, t(`students.residency_${r}`)]),
                    )}
                    <label className="flex items-center gap-2 text-sm sm:col-span-2">
                        <input
                            type="checkbox"
                            className="accent-[rgb(var(--color-primary))]"
                            {...register("isHifz")}
                        />
                        {t("students.isHifz")}
                    </label>
                </div>
            </Card>

            <Card>
                <h2 className="mb-4 font-semibold">
                    {t("students.secPrevious")}
                </h2>
                {field("previousSchool", t("students.previousSchool"))}
            </Card>

            {canMedical && (
                <Card>
                    <h2 className="mb-4 font-semibold">
                        {t("students.secMedical")}
                    </h2>
                    <div className={grid}>
                        <FormField
                            id="allergies"
                            label={t("students.allergies")}
                            error={errors.allergies?.message}
                        >
                            <Textarea
                                id="allergies"
                                rows={2}
                                {...register("allergies")}
                            />
                        </FormField>
                        <FormField
                            id="medicalNotes"
                            label={t("students.medicalNotes")}
                            error={errors.medicalNotes?.message}
                        >
                            <Textarea
                                id="medicalNotes"
                                rows={2}
                                {...register("medicalNotes")}
                            />
                        </FormField>
                    </div>
                </Card>
            )}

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
                    {isSubmitting ? t("students.saving") : t("common.save")}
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

export default function StudentFormPage() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const isEdit = Boolean(id);
    const { t } = useLanguage();
    const { can } = useAuth();
    const notify = useNotify();
    const navigate = useNavigate();
    const { create, update } = useStudentMutations();
    const { student, photo, loading, error } = useStudent(id, {
        withDocuments: false,
        enabled: isEdit,
    });
    // "?application=ID": অনুমোদিত আবেদন থেকে ভর্তি, তথ্য আগে থেকে ভরা থাকে
    const source = useEnrollmentSource(
        isEdit ? null : searchParams.get("application"),
    );
    const application = source.application;

    const onSubmit = async (data) => {
        const saved =
            isEdit ?
                await update(id, data)
            :   await create(data, { applicationId: application?.id });
        notify.success(t(isEdit ? "students.updated" : "students.created"));
        navigate(`/students/${saved.id}`);
    };

    const defaults = studentDefaults();
    let initial = defaults;
    if (student)
        initial = Object.fromEntries(
            Object.keys(defaults).map((k) => [k, student[k] ?? defaults[k]]),
        );
    else if (application) {
        initial = {
            ...defaults,
            fullName: application.fullName,
            dob: application.dob,
            gender: application.gender,
            className: application.appliedClass,
            isHifz: application.isHifz,
            residency: application.residency,
            fatherName: application.fatherName,
            motherName: application.motherName,
            guardianPhone: application.guardianPhone,
            address: application.address,
            previousSchool: application.previousSchool,
        };
    }

    return (
        <div className="mx-auto max-w-3xl space-y-5">
            <h1 className="text-2xl font-semibold">
                {t(isEdit ? "students.edit" : "students.add")}
            </h1>
            {application && (
                <p className="rounded-panel border border-primary bg-primary-soft p-3 text-sm">
                    {t("admissions.enrollingFrom")} {application.applicationNo}
                </p>
            )}
            {(isEdit && loading) || source.loading ?
                <div className="h-64 animate-pulse rounded-panel bg-border" />
            : isEdit && error ?
                <p
                    role="alert"
                    className="rounded-panel border border-danger p-4 text-sm text-danger"
                >
                    {t("students.notFound")}
                </p>
            : source.error ?
                <div className="space-y-3">
                    <p
                        role="alert"
                        className="rounded-panel border border-danger p-4 text-sm text-danger"
                    >
                        {errorMessage(t, source.error)}
                    </p>
                    <Link to="/admissions" className="text-primary underline">
                        {t("admissions.title")}
                    </Link>
                </div>
            :   <StudentForm
                    key={application?.id ?? "form"}
                    initial={initial}
                    initialPhoto={photo}
                    isEdit={isEdit}
                    canMedical={can(PERMISSIONS.MEDICAL_VIEW)}
                    onSubmit={onSubmit}
                    cancelTo={
                        isEdit ? `/students/${id}`
                        : application ?
                            "/admissions"
                        :   "/students"
                    }
                />
            }
        </div>
    );
}
