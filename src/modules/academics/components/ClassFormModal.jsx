import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CLASS_GROUPS } from "../../../constants/academic.js";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import Button from "../../../components/ui/Button.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import Select from "../../../components/ui/Select.jsx";
import { classSchema } from "../schemas/academicSchemas.js";

export default function ClassFormModal({ cls, onSubmit, onClose }) {
    const { t } = useLanguage();
    const [formError, setFormError] = useState(null);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(classSchema),
        defaultValues: {
            name: cls?.name ?? "",
            nameBn: cls?.nameBn ?? "",
            group: cls?.group ?? "general",
        },
    });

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
            title={cls ? t("academics.editClass") : t("academics.addClass")}
            onClose={onClose}
        >
            <form onSubmit={submit} noValidate className="space-y-3">
                <FormField
                    id="name"
                    label={t("academics.className")}
                    error={errors.name?.message}
                >
                    <Input id="name" autoFocus {...register("name")} />
                </FormField>
                <FormField
                    id="nameBn"
                    label={t("academics.classNameBn")}
                    error={errors.nameBn?.message}
                >
                    <Input id="nameBn" {...register("nameBn")} />
                </FormField>
                <FormField
                    id="group"
                    label={t("academics.group")}
                    error={errors.group?.message}
                >
                    <Select id="group" {...register("group")}>
                        {CLASS_GROUPS.map((g) => (
                            <option key={g} value={g}>
                                {t(`academics.group_${g}`)}
                            </option>
                        ))}
                    </Select>
                </FormField>
                {formError && (
                    <p role="alert" className="text-sm text-danger">
                        {formError}
                    </p>
                )}
                <div className="flex justify-end gap-2 pt-2">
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
