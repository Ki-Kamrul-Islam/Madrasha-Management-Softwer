import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useNotify } from "../../../contexts/NotificationContext.jsx";
import {
    PERMISSION_GROUPS,
    PERMISSIONS,
    permissionLabelKey,
} from "../../../constants/permissions.js";
import { ROLE_IDS, SUPER_ADMIN } from "../../../constants/roles.js";
import { errorMessage } from "../../../utils/AppError.js";
import Button from "../../../components/ui/Button.jsx";
import Card from "../../../components/ui/Card.jsx";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import Select from "../../../components/ui/Select.jsx";
import { useRoles } from "../hooks/useRoles.js";

export default function RolesPage() {
    const { t } = useLanguage();
    const { can } = useAuth();
    const notify = useNotify();
    const { byRole, loading, error, save, reset } = useRoles();
    const [roleId, setRoleId] = useState("school_admin");
    const [draft, setDraft] = useState([]);
    const [confirmReset, setConfirmReset] = useState(false);
    const [busy, setBusy] = useState(false);

    const stored = byRole[roleId] ?? [];
    useEffect(() => setDraft(stored), [roleId, byRole]); // eslint-disable-line react-hooks/exhaustive-deps

    const locked = roleId === SUPER_ADMIN;
    const readOnly = locked || !can(PERMISSIONS.ROLES_MANAGE);
    const dirty =
        draft.length !== stored.length ||
        draft.some((p) => !stored.includes(p));

    const toggle = (permission) =>
        setDraft((d) =>
            d.includes(permission) ?
                d.filter((p) => p !== permission)
            :   [...d, permission],
        );

    const run = async (fn, successKey) => {
        setBusy(true);
        try {
            await fn();
            notify.success(t(successKey));
        } catch (err) {
            notify.error(errorMessage(t, err));
        } finally {
            setBusy(false);
            setConfirmReset(false);
        }
    };

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-semibold">
                    {t("rolesPage.title")}
                </h1>
                <p className="mt-1 text-text-secondary">
                    {t("rolesPage.subtitle")}
                </p>
            </div>

            {error ?
                <p
                    role="alert"
                    className="rounded-panel border border-danger p-4 text-sm text-danger"
                >
                    {t("errors.loadFailed")}
                </p>
            : loading ?
                <div className="h-40 animate-pulse rounded-panel bg-border" />
            :   <>
                    <div className="max-w-xs">
                        <label
                            htmlFor="role"
                            className="mb-1 block text-sm font-medium"
                        >
                            {t("rolesPage.selectRole")}
                        </label>
                        <Select
                            id="role"
                            value={roleId}
                            onChange={(e) => setRoleId(e.target.value)}
                        >
                            {ROLE_IDS.map((r) => (
                                <option key={r} value={r}>
                                    {t(`roleNames.${r}`)}
                                </option>
                            ))}
                        </Select>
                    </div>

                    {(locked || readOnly) && (
                        <p className="flex items-center gap-2 text-sm text-text-secondary">
                            <Lock size={16} aria-hidden />
                            {locked ?
                                t("rolesPage.lockedNote")
                            :   t("rolesPage.readOnlyNote")}
                        </p>
                    )}

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {PERMISSION_GROUPS.map(({ group, permissions }) => (
                            <Card key={group}>
                                <fieldset>
                                    <legend className="mb-2 font-semibold">
                                        {t(`permGroup.${group}`)}
                                    </legend>
                                    <div className="space-y-2">
                                        {permissions.map((p) => (
                                            <label
                                                key={p}
                                                className="flex items-start gap-2 text-sm"
                                            >
                                                <input
                                                    type="checkbox"
                                                    className="mt-1 accent-[rgb(var(--color-primary))]"
                                                    checked={draft.includes(p)}
                                                    disabled={readOnly}
                                                    onChange={() => toggle(p)}
                                                />
                                                <span>
                                                    {t(permissionLabelKey(p))}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>
                            </Card>
                        ))}
                    </div>

                    {!readOnly && (
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                disabled={!dirty || busy}
                                onClick={() =>
                                    run(
                                        () => save(roleId, draft),
                                        "rolesPage.saved",
                                    )
                                }
                            >
                                {t("common.save")}
                            </Button>
                            <Button
                                variant="outline"
                                disabled={!dirty || busy}
                                onClick={() => setDraft(stored)}
                            >
                                {t("common.cancel")}
                            </Button>
                            <Button
                                variant="outline"
                                disabled={busy}
                                onClick={() => setConfirmReset(true)}
                            >
                                {t("rolesPage.reset")}
                            </Button>
                            {dirty && (
                                <span className="text-sm text-warning">
                                    {t("rolesPage.unsaved")}
                                </span>
                            )}
                        </div>
                    )}
                </>
            }

            {confirmReset && (
                <ConfirmDialog
                    title={t("rolesPage.reset")}
                    message={t("rolesPage.confirmReset")}
                    busy={busy}
                    onConfirm={() =>
                        run(() => reset(roleId), "rolesPage.resetDone")
                    }
                    onCancel={() => setConfirmReset(false)}
                />
            )}
        </div>
    );
}
