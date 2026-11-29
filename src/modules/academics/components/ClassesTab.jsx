import { useState } from "react";
import {
    Archive,
    ArrowDown,
    ArrowUp,
    Layers,
    Pencil,
    Plus,
} from "lucide-react";
import { PERMISSIONS } from "../../../constants/permissions.js";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useClasses } from "../../../contexts/ClassContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { errorMessage } from "../../../utils/AppError.js";
import { formatNumber } from "../../../utils/format.js";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import DataTable from "../../../components/common/DataTable.jsx";
import StatCard from "../../dashboard/components/StatCard.jsx";
import { useClassOverview, useTeacherOptions } from "../hooks/useAcademics.js";
import ClassFormModal from "./ClassFormModal.jsx";
import SectionsModal from "./SectionsModal.jsx";

export default function ClassesTab() {
    const { t, lang } = useLanguage();
    const { can } = useAuth();
    const { classLabel } = useClasses();
    const notify = useNotify();
    const canManage = can(PERMISSIONS.ACADEMICS_MANAGE);
    const { rows, loading, error, actions } = useClassOverview();
    const teachers = useTeacherOptions(canManage);

    const [form, setForm] = useState(null); // { cls? }
    const [sectionsKey, setSectionsKey] = useState(null);
    const [archiving, setArchiving] = useState(null);
    const [busy, setBusy] = useState(false);

    const sectionsClass = rows.find((r) => r.key === sectionsKey) ?? null;
    const totals = rows.reduce(
        (a, r) => ({
            sections: a.sections + r.sections.length,
            capacity: a.capacity + r.capacity,
            students: a.students + r.students,
        }),
        { sections: 0, capacity: 0, students: 0 },
    );

    const run = async (fn, successKey) => {
        try {
            await fn();
            if (successKey) notify.success(t(successKey));
        } catch (err) {
            notify.error(errorMessage(t, err));
        }
    };

    const confirmArchive = async () => {
        setBusy(true);
        await run(
            () => actions.archiveClass(archiving.key),
            "academics.classArchived",
        );
        setBusy(false);
        setArchiving(null);
    };

    const columns = [
        {
            key: "name",
            header: t("academics.className"),
            sortValue: (r) => classLabel(r.key),
            render: (r) => (
                <span className="font-medium">{classLabel(r.key)}</span>
            ),
        },
        {
            key: "group",
            header: t("academics.group"),
            sortValue: (r) => r.group,
            render: (r) => <Badge>{t(`academics.group_${r.group}`)}</Badge>,
        },
        {
            key: "sections",
            header: t("academics.sectionsCol"),
            sortValue: (r) => String(r.sections.length).padStart(3, "0"),
            render: (r) => formatNumber(r.sections.length, lang),
        },
        {
            key: "students",
            header: t("academics.studentsCol"),
            sortValue: (r) => String(r.students).padStart(5, "0"),
            render: (r) => formatNumber(r.students, lang),
        },
        {
            key: "capacity",
            header: t("academics.capacityCol"),
            sortValue: (r) => String(r.capacity).padStart(5, "0"),
            render: (r) => formatNumber(r.capacity, lang),
        },
        {
            key: "fill",
            header: t("academics.fillCol"),
            render: (r) =>
                r.capacity === 0 ?
                    "—"
                :   <Badge
                        variant={r.students > r.capacity ? "danger" : "neutral"}
                    >
                        {formatNumber(
                            Math.round((r.students / r.capacity) * 100),
                            lang,
                        )}
                        %
                    </Badge>,
        },
        {
            key: "actions",
            header: t("academics.actions"),
            render: (r) => {
                const index = rows.findIndex((x) => x.key === r.key);
                return (
                    <div className="flex gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSectionsKey(r.key)}
                            aria-label={`${t("academics.manageSections")}: ${classLabel(r.key)}`}
                            title={t("academics.manageSections")}
                        >
                            <Layers size={16} />
                        </Button>
                        {canManage && (
                            <>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    disabled={index === 0}
                                    onClick={() =>
                                        run(() =>
                                            actions.moveClass(r.key, "up"),
                                        )
                                    }
                                    aria-label={`${t("academics.moveUp")}: ${classLabel(r.key)}`}
                                    title={t("academics.moveUp")}
                                >
                                    <ArrowUp size={16} />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    disabled={index === rows.length - 1}
                                    onClick={() =>
                                        run(() =>
                                            actions.moveClass(r.key, "down"),
                                        )
                                    }
                                    aria-label={`${t("academics.moveDown")}: ${classLabel(r.key)}`}
                                    title={t("academics.moveDown")}
                                >
                                    <ArrowDown size={16} />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setForm({ cls: r })}
                                    aria-label={`${t("academics.editClass")}: ${classLabel(r.key)}`}
                                    title={t("academics.editClass")}
                                >
                                    <Pencil size={16} />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setArchiving(r)}
                                    aria-label={`${t("academics.archive")}: ${classLabel(r.key)}`}
                                    title={t("academics.archive")}
                                >
                                    <Archive size={16} />
                                </Button>
                            </>
                        )}
                    </div>
                );
            },
        },
    ];

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                <StatCard
                    label={t("academics.statClasses")}
                    value={rows.length}
                    loading={loading}
                />
                <StatCard
                    label={t("academics.statSections")}
                    value={totals.sections}
                    loading={loading}
                />
                <StatCard
                    label={t("academics.statCapacity")}
                    value={totals.capacity}
                    loading={loading}
                />
                <StatCard
                    label={t("academics.statStudents")}
                    value={totals.students}
                    loading={loading}
                />
            </div>

            {canManage && (
                <div className="flex justify-end">
                    <Button onClick={() => setForm({})}>
                        <Plus size={16} aria-hidden /> {t("academics.addClass")}
                    </Button>
                </div>
            )}

            <DataTable
                columns={columns}
                rows={rows.map((r) => ({ ...r, id: r.key }))}
                loading={loading}
                error={error}
                searchText={(r) => `${classLabel(r.key)} ${r.name} ${r.nameBn}`}
                emptyState={
                    <p className="text-sm text-text-secondary">
                        {t("academics.noClasses")}
                    </p>
                }
                pageSize={20}
            />

            {form && (
                <ClassFormModal
                    cls={form.cls}
                    onClose={() => setForm(null)}
                    onSubmit={async (values) => {
                        if (form.cls)
                            await actions.updateClass(form.cls.key, values);
                        else await actions.createClass(values);
                        notify.success(
                            t(
                                form.cls ?
                                    "academics.classUpdated"
                                :   "academics.classCreated",
                            ),
                        );
                        setForm(null);
                    }}
                />
            )}

            {sectionsClass && (
                <SectionsModal
                    cls={sectionsClass}
                    teachers={teachers}
                    canManage={canManage}
                    actions={actions}
                    onClose={() => setSectionsKey(null)}
                />
            )}

            {archiving && (
                <ConfirmDialog
                    danger
                    busy={busy}
                    title={t("academics.archive")}
                    message={`${t("academics.confirmArchiveClass")} ${classLabel(archiving.key)}`}
                    confirmLabel={t("academics.archive")}
                    onConfirm={confirmArchive}
                    onCancel={() => setArchiving(null)}
                />
            )}
        </div>
    );
}
