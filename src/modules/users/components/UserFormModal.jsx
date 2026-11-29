import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { ROLE_IDS, SUPER_ADMIN } from "../../../constants/roles.js";
import { errorMessage } from "../../../utils/AppError.js";
import Button from "../../../components/ui/Button.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import Select from "../../../components/ui/Select.jsx";
import { userCreateSchema, userEditSchema } from "../schemas/userSchemas.js";

export default function UserFormModal({ user, onSubmit, onClose }) {
    const { t } = useLanguage();
    const { user: me } = useAuth();
    const isEdit = Boolean(user);
    const [formError, setFormError] = useState(null);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(isEdit ? userEditSchema : userCreateSchema),
        defaultValues: {
            fullName: user?.fullName ?? "",
            username: user?.username ?? "",
            email: user?.email ?? "",
            phone: user?.phone ?? "",
            role: user?.role ?? "teacher",
            password: "",
        },
    });

    // শুধু Super Admin অন্যকে Super Admin বানাতে পারে
    const roles = ROLE_IDS.filter(
        (r) => r !== SUPER_ADMIN || me.role === SUPER_ADMIN,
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
            title={isEdit ? t("users.edit") : t("users.add")}
            onClose={onClose}
        >
            <form onSubmit={submit} noValidate className="space-y-3">
                <FormField
                    id="fullName"
                    label={t("auth.fullName")}
                    error={errors.fullName?.message}
                >
                    <Input id="fullName" autoFocus {...register("fullName")} />
                </FormField>
                <FormField
                    id="username"
                    label={t("auth.username")}
                    error={errors.username?.message}
                >
                    <Input
                        id="username"
                        disabled={isEdit}
                        autoComplete="off"
                        {...register("username")}
                    />
                </FormField>
                {!isEdit && (
                    <FormField
                        id="password"
                        label={t("auth.password")}
                        error={errors.password?.message}
                    >
                        <Input
                            id="password"
                            type="password"
                            autoComplete="new-password"
                            {...register("password")}
                        />
                    </FormField>
                )}
                <FormField
                    id="role"
                    label={t("users.role")}
                    error={errors.role?.message}
                >
                    <Select id="role" {...register("role")}>
                        {roles.map((r) => (
                            <option key={r} value={r}>
                                {t(`roleNames.${r}`)}
                            </option>
                        ))}
                    </Select>
                </FormField>
                <FormField
                    id="email"
                    label={t("users.email")}
                    error={errors.email?.message}
                >
                    <Input id="email" type="email" {...register("email")} />
                </FormField>
                <FormField
                    id="phone"
                    label={t("users.phone")}
                    error={errors.phone?.message}
                >
                    <Input id="phone" type="tel" {...register("phone")} />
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
