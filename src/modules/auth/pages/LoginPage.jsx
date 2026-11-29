import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import AuthLayout from "../../../layouts/AuthLayout/AuthLayout.jsx";
import Button from "../../../components/ui/Button.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import Input from "../../../components/ui/Input.jsx";
import { loginSchema } from "../schemas.js";

export default function LoginPage() {
    const { t } = useLanguage();
    const { status, login } = useAuth();
    const location = useLocation();
    const [formError, setFormError] = useState(null);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: { username: "", password: "" },
    });

    if (status === "loading")
        return (
            <p className="p-8 text-center text-text-secondary">
                {t("ui.loading")}
            </p>
        );
    if (status === "needsSetup") return <Navigate to="/setup" replace />;
    if (status === "authenticated")
        return <Navigate to={location.state?.from ?? "/"} replace />;

    const onSubmit = async (values) => {
        setFormError(null);
        try {
            await login(values.username, values.password);
        } catch (err) {
            setFormError(errorMessage(t, err));
        }
    };

    return (
        <AuthLayout
            title={t("auth.loginTitle")}
            subtitle={t("auth.loginSubtitle")}
        >
            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-4"
            >
                <FormField
                    id="username"
                    label={t("auth.username")}
                    error={errors.username?.message}
                >
                    <Input
                        id="username"
                        autoComplete="username"
                        autoFocus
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
                        autoComplete="current-password"
                        {...register("password")}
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
                    {isSubmitting ? t("auth.signingIn") : t("auth.signIn")}
                </Button>
            </form>
        </AuthLayout>
    );
}
