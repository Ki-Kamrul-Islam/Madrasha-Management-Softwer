import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import * as permissionService from "../../../services/permissionService.js";

export function useRoles() {
    const { user: actor, refreshPermissions } = useAuth();
    const [byRole, setByRole] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const reload = useCallback(async () => {
        try {
            setByRole(await permissionService.getAllRolePermissions());
            setError(null);
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        reload();
    }, [reload]);

    const afterChange = async (roleId) => {
        await reload();
        if (roleId === actor.role) await refreshPermissions();
    };

    return {
        byRole,
        loading,
        error,
        save: async (roleId, permissions) => {
            await permissionService.setRolePermissions(
                roleId,
                permissions,
                actor,
            );
            await afterChange(roleId);
        },
        reset: async (roleId) => {
            await permissionService.resetRolePermissions(roleId, actor);
            await afterChange(roleId);
        },
    };
}
