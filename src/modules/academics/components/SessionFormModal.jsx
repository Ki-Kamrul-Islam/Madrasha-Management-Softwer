import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import Button from "../../../components/ui/Button.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import { sessionSchema } from "../schemas/academicSchemas.js";

export default function SessionFormModal({ session, onSubmit, onClose }) {
    const { t } = useLanguage();
    const [formError, setFormError] = useState(null);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(sessionSchema),
        defaultValues: {
            name: session?.name ?? String(new Date().getFullYear()),
            startDate: session?.startDate ?? "",
            endDate: session?.endDate ?? "",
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
            title={
                session ? t("academics.editSession") : t("academics.addSession")
            }
            onClose={onClose}
        >
            <form onSubmit={submit} noValidate className="space-y-3">
                <FormField
                    id="sesName"
                    label={t("academics.sessionName")}
                    error={errors.name?.message}
                >
                    <Input id="sesName" autoFocus {...register("name")} />
                </FormField>
                <FormField
                    id="sesStart"
                    label={t("academics.startDate")}
                    error={errors.startDate?.message}
                >
                    <Input
                        id="sesStart"
                        type="date"
                        {...register("startDate")}
                    />
                </FormField>
                <FormField
                    id="sesEnd"
                    label={t("academics.endDate")}
                    error={errors.endDate?.message}
                >
                    <Input id="sesEnd" type="date" {...register("endDate")} />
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
