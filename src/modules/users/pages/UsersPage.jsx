import { useMemo, useState } from "react";
import {
    Archive,
    KeyRound,
    Pencil,
    Plus,
    UserCheck,
    UserX,
} from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import { PERMISSIONS } from "../../../constants/permissions.js";
import { ROLE_IDS } from "../../../constants/roles.js";
import { errorMessage } from "../../../utils/AppError.js";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import Select from "../../../components/ui/Select.jsx";
import DataTable from "../../../components/common/DataTable.jsx";
import ResetPasswordModal from "../components/ResetPasswordModal.jsx";
import UserFormModal from "../components/UserFormModal.jsx";
import { useUsers } from "../hooks/useUsers.js";

export default function UsersPage() {
    const { t, lang } = useLanguage();
    const { can, user: me } = useAuth();
    const notify = useNotify();
    const { users, loading, error, actions } = useUsers();
    const canManage = can(PERMISSIONS.USERS_MANAGE);

    const [roleFilter, setRoleFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [form, setForm] = useState(null); // { user? }
    const [resetTarget, setResetTarget] = useState(null);
    const [confirm, setConfirm] = useState(null); // { type, user }
    const [busy, setBusy] = useState(false);

    const rows = useMemo(
        () =>
            users.filter(
                (u) =>
                    (!roleFilter || u.role === roleFilter) &&
                    (!statusFilter || u.status === statusFilter),
            ),
        [users, roleFilter, statusFilter],
    );

    const formatDate = (iso) =>
        iso ?
            new Date(iso).toLocaleString(lang === "bn" ? "bn-BD" : "en-GB")
        :   t("users.never");

    const runConfirmed = async () => {
        setBusy(true);
        try {
            const { type, user } = confirm;
            if (type === "archive") await actions.archive(user.id);
            else
                await actions.setStatus(
                    user.id,
                    type === "suspend" ? "suspended" : "active",
                );
            notify.success(
                t(
                    type === "archive" ? "users.archived" : (
                        "users.statusChanged"
                    ),
                ),
            );
            setConfirm(null);
        } catch (err) {
            notify.error(errorMessage(t, err));
            setConfirm(null);
        } finally {
            setBusy(false);
        }
    };

    const columns = [
        {
            key: "fullName",
            header: t("users.name"),
            sortValue: (u) => u.fullName,
        },
        {
            key: "username",
            header: t("auth.username"),
            sortValue: (u) => u.username,
        },
        {
            key: "role",
            header: t("users.role"),
            sortValue: (u) => t(`roleNames.${u.role}`),
            render: (u) => t(`roleNames.${u.role}`),
        },
        {
            key: "status",
            header: t("users.status"),
            sortValue: (u) => u.status,
            render: (u) => (
                <Badge variant={u.status === "active" ? "success" : "danger"}>
                    {t(`users.${u.status}`)}
                </Badge>
            ),
        },
        {
            key: "lastLoginAt",
            header: t("users.lastLogin"),
            sortValue: (u) => u.lastLoginAt ?? "",
            render: (u) => formatDate(u.lastLoginAt),
        },
    ];

    if (canManage) {
        columns.push({
            key: "actions",
            header: t("users.actions"),
            render: (u) => {
                const self = u.id === me.id;
                return (
                    <div className="flex gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setForm({ user: u })}
                            aria-label={`${t("users.edit")}: ${u.fullName}`}
                            title={t("users.edit")}
                        >
                            <Pencil size={16} />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setResetTarget(u)}
                            aria-label={`${t("users.resetPassword")}: ${u.fullName}`}
                            title={t("users.resetPassword")}
                        >
                            <KeyRound size={16} />
                        </Button>
                        {u.status === "active" ?
                            <Button
                                variant="ghost"
                                size="icon"
                                disabled={self}
                                onClick={() =>
                                    setConfirm({ type: "suspend", user: u })
                                }
                                aria-label={`${t("users.suspend")}: ${u.fullName}`}
                                title={t("users.suspend")}
                            >
                                <UserX size={16} />
                            </Button>
                        :   <Button
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                    setConfirm({ type: "activate", user: u })
                                }
                                aria-label={`${t("users.activate")}: ${u.fullName}`}
                                title={t("users.activate")}
                            >
                                <UserCheck size={16} />
                            </Button>
                        }
                        <Button
                            variant="ghost"
                            size="icon"
                            disabled={self}
                            onClick={() =>
                                setConfirm({ type: "archive", user: u })
                            }
                            aria-label={`${t("users.archive")}: ${u.fullName}`}
                            title={t("users.archive")}
                        >
                            <Archive size={16} />
                        </Button>
                    </div>
                );
            },
        });
    }

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold">
                        {t("users.title")}
                    </h1>
                    <p className="mt-1 text-text-secondary">
                        {t("users.subtitle")}
                    </p>
                </div>
                {canManage && (
                    <Button onClick={() => setForm({})}>
                        <Plus size={16} aria-hidden /> {t("users.add")}
                    </Button>
                )}
            </div>

            <DataTable
                columns={columns}
                rows={rows}
                loading={loading}
                error={error}
                searchText={(u) =>
                    `${u.fullName} ${u.username} ${u.email ?? ""} ${u.phone ?? ""}`
                }
                emptyState={
                    <p className="text-sm text-text-secondary">
                        {t("users.empty")}
                    </p>
                }
                filters={
                    <>
                        <Select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            aria-label={t("users.role")}
                            className="w-auto"
                        >
                            <option value="">{t("users.allRoles")}</option>
                            {ROLE_IDS.map((r) => (
                                <option key={r} value={r}>
                                    {t(`roleNames.${r}`)}
                                </option>
                            ))}
                        </Select>
                        <Select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            aria-label={t("users.status")}
                            className="w-auto"
                        >
                            <option value="">{t("users.allStatuses")}</option>
                            <option value="active">{t("users.active")}</option>
                            <option value="suspended">
                                {t("users.suspended")}
                            </option>
                        </Select>
                    </>
                }
            />

            {form && (
                <UserFormModal
                    user={form.user}
                    onClose={() => setForm(null)}
                    onSubmit={async (values) => {
                        if (form.user)
                            await actions.update(form.user.id, values);
                        else await actions.create(values);
                        notify.success(
                            t(form.user ? "users.updated" : "users.created"),
                        );
                        setForm(null);
                    }}
                />
            )}

            {resetTarget && (
                <ResetPasswordModal
                    user={resetTarget}
                    onClose={() => setResetTarget(null)}
                    onSubmit={async (password) => {
                        await actions.resetPassword(resetTarget.id, password);
                        notify.success(t("users.passwordReset"));
                        setResetTarget(null);
                    }}
                />
            )}

            {confirm && (
                <ConfirmDialog
                    danger={confirm.type !== "activate"}
                    busy={busy}
                    title={t(`users.${confirm.type}`)}
                    message={`${t(`users.confirm_${confirm.type}`)} ${confirm.user.fullName}`}
                    confirmLabel={t(`users.${confirm.type}`)}
                    onConfirm={runConfirmed}
                    onCancel={() => setConfirm(null)}
                />
            )}
        </div>
    );
}
