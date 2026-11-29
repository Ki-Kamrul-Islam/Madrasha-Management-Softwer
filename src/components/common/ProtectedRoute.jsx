import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import ForbiddenPage from "./ForbiddenPage.jsx";

export default function ProtectedRoute({ permission, children }) {
    const { status, can } = useAuth();
    const { t } = useLanguage();
    const location = useLocation();

    if (status === "loading")
        return (
            <p className="p-8 text-center text-text-secondary">
                {t("ui.loading")}
            </p>
        );
    if (status === "needsSetup") return <Navigate to="/setup" replace />;
    if (status === "anonymous")
        return (
            <Navigate to="/login" replace state={{ from: location.pathname }} />
        );
    if (permission && !can(permission)) return <ForbiddenPage />;
    return children ?? <Outlet />;
}
