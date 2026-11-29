import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import AuthLayout from "../../../layouts/AuthLayout/AuthLayout.jsx";
import Button from "../../../components/ui/Button.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import { setupSchema } from "../schemas.js";

// প্রথমবার চালুর পর্দা: ডিফল্ট পাসওয়ার্ড নেই, মালিক নিজেই প্রথম Super Admin তৈরি করেন।
export default function SetupPage() {
    const { t } = useLanguage();
    const { status, setup } = useAuth();
    const [formError, setFormError] = useState(null);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(setupSchema),
        defaultValues: {
            fullName: "",
            username: "",
            password: "",
            confirmPassword: "",
        },
    });

    if (status === "loading")
        return (
            <p className="p-8 text-center text-text-secondary">
                {t("ui.loading")}
            </p>
        );
    if (status === "authenticated") return <Navigate to="/" replace />;
    if (status === "anonymous") return <Navigate to="/login" replace />;

    const onSubmit = async (values) => {
        setFormError(null);
        try {
            await setup(values);
        } catch (err) {
            setFormError(errorMessage(t, err));
        }
    };

    return (
        <AuthLayout
            title={t("auth.setupTitle")}
            subtitle={t("auth.setupSubtitle")}
        >
            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-4"
            >
                <FormField
                    id="fullName"
                    label={t("auth.fullName")}
                    error={errors.fullName?.message}
                >
                    <Input
                        id="fullName"
                        autoComplete="name"
                        autoFocus
                        {...register("fullName")}
                    />
                </FormField>
                <FormField
                    id="username"
                    label={t("auth.username")}
                    error={errors.username?.message}
                >
                    <Input
                        id="username"
                        autoComplete="username"
                        {...register("username")}
                    />
                </FormField>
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
                <FormField
                    id="confirmPassword"
                    label={t("auth.confirmPassword")}
                    error={errors.confirmPassword?.message}
                >
                    <Input
                        id="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        {...register("confirmPassword")}
                    />
                </FormField>
                {formError && (
                    <p role="alert" className="text-sm text-danger">
                        {formError}
                    </p>
                )}
                <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                >
                    {t("auth.createAdmin")}
                </Button>
                <p className="text-xs text-muted">{t("auth.setupNote")}</p>
            </form>
        </AuthLayout>
    );
}
