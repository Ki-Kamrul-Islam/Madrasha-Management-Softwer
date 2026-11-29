import { ThemeProvider } from "../contexts/ThemeContext.jsx";
import { LanguageProvider } from "../contexts/LanguageContext.jsx";
import { NotificationProvider } from "../contexts/NotificationContext.jsx";
import { AuthProvider } from "../contexts/AuthContext.jsx";
import { ClassProvider } from "../contexts/ClassContext.jsx";

export function AppProviders({ children }) {
    return (
        <ThemeProvider>
            <LanguageProvider>
                <NotificationProvider>
                    <AuthProvider>
                        <ClassProvider>{children}</ClassProvider>
                    </AuthProvider>
                </NotificationProvider>
            </LanguageProvider>
        </ThemeProvider>
    );
}
