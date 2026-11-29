import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import Button from "../../../components/ui/Button.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import { resetPasswordSchema } from "../schemas/userSchemas.js";

export default function ResetPasswordModal({ user, onSubmit, onClose }) {
    const { t } = useLanguage();
    const [formError, setFormError] = useState(null);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: { password: "" },
    });

    const submit = handleSubmit(async (values) => {
        setFormError(null);
        try {
            await onSubmit(values.password);
        } catch (err) {
            setFormError(errorMessage(t, err));
        }
    });

    return (
        <Modal
            title={`${t("users.resetPassword")}: ${user.fullName}`}
            onClose={onClose}
        >
            <form onSubmit={submit} noValidate className="space-y-3">
                <FormField
                    id="newPassword"
                    label={t("users.newPassword")}
                    error={errors.password?.message}
                >
                    <Input
                        id="newPassword"
                        type="password"
                        autoComplete="new-password"
                        autoFocus
                        {...register("password")}
                    />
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
