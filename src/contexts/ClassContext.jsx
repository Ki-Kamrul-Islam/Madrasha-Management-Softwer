import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import { useAuth } from "./AuthContext.jsx";
import { useLanguage } from "./LanguageContext.jsx";
import * as classService from "../services/classService.js";

const ClassContext = createContext(null);

// সাইন ইনের পর ক্লাস-তালিকা লোড করে (প্রথমবার ডিফল্ট ক্লাস বসিয়ে)। সব ফর্ম ও তালিকা এখান থেকে শ্রেণির নাম নেয়।
export function ClassProvider({ children }) {
    const { status, user } = useAuth();
    const { lang, t } = useLanguage();
    const [data, setData] = useState({
        classes: [],
        sections: [],
        loading: true,
    });

    const refresh = useCallback(async () => {
        if (!user) return;
        try {
            await classService.ensureDefaultClasses(user); // Mutating: শুধু প্রথমবার, তালিকা খালি থাকলে
            const { classes, sections } =
                await classService.getClassOptions(user);
            setData({ classes, sections, loading: false });
        } catch {
            setData((d) => ({ ...d, loading: false }));
        }
    }, [user]);

    useEffect(() => {
        if (status === "authenticated") refresh();
        else
            setData({
                classes: [],
                sections: [],
                loading: status === "loading",
            });
    }, [status, refresh]);

    const value = useMemo(() => {
        const byKey = new Map(data.classes.map((c) => [c.key, c]));
        // তালিকায় না থাকলে (আর্কাইভ বা পুরোনো ডেটা) ডিফল্ট অনুবাদ, তাও না থাকলে key নিজেই
        const classLabel = (key) => {
            const c = byKey.get(key);
            if (c)
                return (
                    (lang === "bn" ? c.nameBn || c.name : c.name || c.nameBn) ||
                    key
                );
            const legacy = t(`classNames.${key}`);
            return legacy.startsWith("classNames.") ? key : legacy;
        };
        return {
            classes: data.classes,
            loading: data.loading,
            classLabel,
            classOrder: (key) => data.classes.findIndex((c) => c.key === key),
            sectionsOf: (key) =>
                data.sections
                    .filter((s) => s.classKey === key)
                    .map((s) => s.name)
                    .sort((a, b) =>
                        a.localeCompare(b, undefined, { numeric: true }),
                    ),
            refresh,
        };
    }, [data, lang, t, refresh]);

    return (
        <ClassContext.Provider value={value}>{children}</ClassContext.Provider>
    );
}

export function useClasses() {
    const ctx = useContext(ClassContext);
    if (!ctx) throw new Error("useClasses must be used inside ClassProvider");
    return ctx;
}
