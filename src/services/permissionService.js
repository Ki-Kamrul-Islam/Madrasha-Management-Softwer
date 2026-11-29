import { ALL_PERMISSIONS, PERMISSIONS } from "../constants/permissions.js";
import {
    DEFAULT_ROLE_PERMISSIONS,
    ROLE_IDS,
    SUPER_ADMIN,
} from "../constants/roles.js";
import { rolePermissionRepository } from "../repositories/rolePermissionRepository.js";
import { AppError } from "../utils/AppError.js";

// ---- Non-mutating ----
export async function getRolePermissions(roleId) {
    if (roleId === SUPER_ADMIN) return [...ALL_PERMISSIONS];
    const stored = (await rolePermissionRepository.getAll())[roleId];
    if (stored)
        return stored.permissions.filter((p) => ALL_PERMISSIONS.includes(p));
    return [...(DEFAULT_ROLE_PERMISSIONS[roleId] ?? [])];
}

export async function getAllRolePermissions() {
    const entries = await Promise.all(
        ROLE_IDS.map(async (id) => [id, await getRolePermissions(id)]),
    );
    return Object.fromEntries(entries);
}

export async function assertCan(actor, permission) {
    if (!actor) throw new AppError("errors.notAllowed");
    const permissions = await getRolePermissions(actor.role);
    if (!permissions.includes(permission))
        throw new AppError("errors.notAllowed");
}

export async function hasPermission(actor, permission) {
    if (!actor) return false;
    return (await getRolePermissions(actor.role)).includes(permission);
}

// ---- Mutating ----
export async function setRolePermissions(roleId, permissions, actor) {
    await assertCan(actor, PERMISSIONS.ROLES_MANAGE);
    if (!ROLE_IDS.includes(roleId)) throw new AppError("errors.notFound");
    if (roleId === SUPER_ADMIN) throw new AppError("errors.roleLocked");
    const clean = [...new Set(permissions)].filter((p) =>
        ALL_PERMISSIONS.includes(p),
    );
    await rolePermissionRepository.set(roleId, clean, actor.id);
    return clean;
}

export async function resetRolePermissions(roleId, actor) {
    await assertCan(actor, PERMISSIONS.ROLES_MANAGE);
    if (roleId === SUPER_ADMIN) throw new AppError("errors.roleLocked");
    await rolePermissionRepository.remove(roleId);
}
