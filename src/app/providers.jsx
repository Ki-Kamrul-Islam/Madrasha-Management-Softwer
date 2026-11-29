import { ThemeProvider } from "../contexts/ThemeContext.jsx";
import { LanguageProvider } from "../contexts/LanguageContext.jsx";
import { NotificationProvider } from "../contexts/NotificationContext.jsx";
import { AuthProvider } from "../contexts/AuthContext.jsx";

export function AppProviders({ children }) {
    return (
        <ThemeProvider>
            <LanguageProvider>
                <NotificationProvider>
                    <AuthProvider>{children}</AuthProvider>
                </NotificationProvider>
            </LanguageProvider>
        </ThemeProvider>
    );
}
