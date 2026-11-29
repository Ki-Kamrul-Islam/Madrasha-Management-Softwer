import { useState } from "react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { cn } from "../../../utils/cn.js";
import ClassesTab from "../components/ClassesTab.jsx";
import SessionsTab from "../components/SessionsTab.jsx";

export default function AcademicsPage() {
    const { t } = useLanguage();
    const [tab, setTab] = useState("classes");
    const tabs = [
        ["classes", t("academics.tabClasses")],
        ["sessions", t("academics.tabSessions")],
    ];

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-semibold">
                    {t("academics.title")}
                </h1>
                <p className="mt-1 text-text-secondary">
                    {t("academics.subtitle")}
                </p>
            </div>
            <div role="tablist" className="flex gap-1 border-b border-border">
                {tabs.map(([key, label]) => (
                    <button
                        key={key}
                        role="tab"
                        type="button"
                        id={`tab-${key}`}
                        aria-selected={tab === key}
                        aria-controls={`panel-${key}`}
                        onClick={() => setTab(key)}
                        className={cn(
                            "-mb-px border-b-2 px-4 py-2 text-sm font-medium",
                            tab === key ?
                                "border-primary text-primary"
                            :   "border-transparent text-text-secondary hover:text-primary",
                        )}
                    >
                        {label}
                    </button>
                ))}
            </div>
            <div
                role="tabpanel"
                id={`panel-${tab}`}
                aria-labelledby={`tab-${tab}`}
            >
                {tab === "classes" ?
                    <ClassesTab />
                :   <SessionsTab />}
            </div>
        </div>
    );
}
