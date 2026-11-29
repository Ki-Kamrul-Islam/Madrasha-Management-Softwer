import { useState } from "react";
import { Archive, Pencil } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useClasses } from "../../../contexts/ClassContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import { formatNumber } from "../../../utils/format.js";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import Select from "../../../components/ui/Select.jsx";
import { sectionSchema } from "../schemas/academicSchemas.js";

function SectionForm({ section, teachers, onSubmit, onCancel }) {
    const { t } = useLanguage();
    const [formError, setFormError] = useState(null);
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(sectionSchema),
        defaultValues: {
            name: section?.name ?? "",
            capacity: section ? String(section.capacity) : "30",
            room: section?.room ?? "",
            classTeacherRef: section?.classTeacherRef ?? "",
        },
    });

    const submit = handleSubmit(async (values) => {
        setFormError(null);
        try {
            await onSubmit(values);
            if (!section)
                reset({
                    name: "",
                    capacity: values.capacity,
                    room: "",
                    classTeacherRef: "",
                });
        } catch (err) {
            setFormError(errorMessage(t, err));
        }
    });

    return (
        <form
            onSubmit={submit}
            noValidate
            className="space-y-3 rounded-panel border border-border p-3"
        >
            <h4 className="text-sm font-semibold">
                {section ?
                    t("academics.editSection")
                :   t("academics.addSection")}
            </h4>
            <div className="grid gap-3 sm:grid-cols-2">
                <FormField
                    id="secName"
                    label={t("academics.sectionName")}
                    error={errors.name?.message}
                >
                    <Input id="secName" {...register("name")} />
                </FormField>
                <FormField
                    id="secCapacity"
                    label={t("academics.capacity")}
                    error={errors.capacity?.message}
                >
                    <Input
                        id="secCapacity"
                        inputMode="numeric"
                        {...register("capacity")}
                    />
                </FormField>
                <FormField
                    id="secRoom"
                    label={t("academics.room")}
                    error={errors.room?.message}
                >
                    <Input id="secRoom" {...register("room")} />
                </FormField>
                <FormField
                    id="secTeacher"
                    label={t("academics.classTeacher")}
                    error={errors.classTeacherRef?.message}
                >
                    <Select id="secTeacher" {...register("classTeacherRef")}>
                        <option value="">{t("academics.noTeacher")}</option>
                        {teachers.map((x) => (
                            <option key={x.id} value={x.id}>
                                {x.fullName} ({x.employeeId})
                            </option>
                        ))}
                    </Select>
                </FormField>
            </div>
            {formError && (
                <p role="alert" className="text-sm text-danger">
                    {formError}
                </p>
            )}
            <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={isSubmitting}>
                    {t("common.save")}
                </Button>
                {section && (
                    <Button variant="outline" size="sm" onClick={onCancel}>
                        {t("common.cancel")}
                    </Button>
                )}
            </div>
        </form>
    );
}

export default function SectionsModal({
    cls,
    teachers,
    canManage,
    actions,
    onClose,
}) {
    const { t, lang } = useLanguage();
    const { classLabel } = useClasses();
    const notify = useNotify();
    const [editing, setEditing] = useState(null);
    const [archiving, setArchiving] = useState(null);
    const [busy, setBusy] = useState(false);

    const confirmArchive = async () => {
        setBusy(true);
        try {
            await actions.archiveSection(archiving.id);
            notify.success(t("academics.sectionArchived"));
        } catch (err) {
            notify.error(errorMessage(t, err));
        } finally {
            setBusy(false);
            setArchiving(null);
        }
    };

    const unassigned =
        cls.students - cls.sections.reduce((sum, s) => sum + s.students, 0);

    return (
        <Modal
            title={`${t("academics.sectionsTitle")}: ${classLabel(cls.key)}`}
            onClose={onClose}
            size="lg"
        >
            <div className="space-y-4">
                {cls.sections.length === 0 ?
                    <p className="text-sm text-text-secondary">
                        {t("academics.noSections")}
                    </p>
                :   <ul className="divide-y divide-border rounded-panel border border-border">
                        {cls.sections.map((s) => (
                            <li
                                key={s.id}
                                className="flex flex-wrap items-center gap-3 p-3 text-sm"
                            >
                                <span className="w-16 font-semibold">
                                    {s.name}
                                </span>
                                <span className="text-text-secondary">
                                    {formatNumber(s.students, lang)} /{" "}
                                    {formatNumber(s.capacity, lang)}
                                </span>
                                {s.students > s.capacity && (
                                    <Badge variant="danger">
                                        {t("academics.overCapacity")}
                                    </Badge>
                                )}
                                <span className="min-w-0 flex-1 truncate text-text-secondary">
                                    {s.teacherName ?
                                        `${t("academics.classTeacher")}: ${s.teacherName}`
                                    :   ""}
                                    {s.room ?
                                        ` · ${t("academics.room")}: ${s.room}`
                                    :   ""}
                                </span>
                                {canManage && (
                                    <div className="flex gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => setEditing(s)}
                                            aria-label={`${t("academics.editSection")}: ${s.name}`}
                                            title={t("academics.editSection")}
                                        >
                                            <Pencil size={16} />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => setArchiving(s)}
                                            aria-label={`${t("academics.archive")}: ${s.name}`}
                                            title={t("academics.archive")}
                                        >
                                            <Archive size={16} />
                                        </Button>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                }
                {unassigned > 0 && (
                    <p className="text-sm text-text-secondary">
                        {t("academics.unassigned")}:{" "}
                        {formatNumber(unassigned, lang)}
                    </p>
                )}

                {canManage && (
                    <SectionForm
                        key={editing?.id ?? "new"}
                        section={editing}
                        teachers={teachers}
                        onCancel={() => setEditing(null)}
                        onSubmit={async (values) => {
                            if (editing) {
                                await actions.updateSection(editing.id, values);
                                notify.success(t("academics.sectionUpdated"));
                                setEditing(null);
                            } else {
                                await actions.createSection(cls.key, values);
                                notify.success(t("academics.sectionCreated"));
                            }
                        }}
                    />
                )}
            </div>

            {archiving && (
                <ConfirmDialog
                    danger
                    busy={busy}
                    title={t("academics.archive")}
                    message={`${t("academics.confirmArchiveSection")} ${archiving.name}`}
                    confirmLabel={t("academics.archive")}
                    onConfirm={confirmArchive}
                    onCancel={() => setArchiving(null)}
                />
            )}
        </Modal>
    );
}
