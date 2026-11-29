import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
} from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { generateId } from "../utils/id.js";
import { cn } from "../utils/cn.js";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const push = useCallback((type, message) => {
        const id = generateId("toast");
        setToasts((list) => [...list, { id, type, message }]);
        setTimeout(
            () => setToasts((list) => list.filter((x) => x.id !== id)),
            4000,
        );
    }, []);

    const value = useMemo(
        () => ({
            success: (m) => push("success", m),
            error: (m) => push("error", m),
        }),
        [push],
    );

    return (
        <NotificationContext.Provider value={value}>
            {children}
            <div
                role="status"
                aria-live="polite"
                className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
            >
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={cn(
                            "flex items-start gap-2 rounded-panel border bg-card p-3 text-sm shadow-pop",
                            toast.type === "success" ?
                                "border-success"
                            :   "border-danger",
                        )}
                    >
                        {toast.type === "success" ?
                            <CheckCircle2
                                size={18}
                                className="mt-0.5 shrink-0 text-success"
                                aria-hidden
                            />
                        :   <XCircle
                                size={18}
                                className="mt-0.5 shrink-0 text-danger"
                                aria-hidden
                            />
                        }
                        <span>{toast.message}</span>
                    </div>
                ))}
            </div>
        </NotificationContext.Provider>
    );
}

export function useNotify() {
    const ctx = useContext(NotificationContext);
    if (!ctx)
        throw new Error("useNotify must be used inside NotificationProvider");
    return ctx;
}
