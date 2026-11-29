import {
    PASSWORD_MIN_LENGTH,
    USERNAME_PATTERN,
} from "../constants/authRules.js";
import { PERMISSIONS } from "../constants/permissions.js";
import { ROLE_IDS, SUPER_ADMIN } from "../constants/roles.js";
import { userRepository } from "../repositories/userRepository.js";
import { AppError } from "../utils/AppError.js";
import { hashPassword } from "../utils/password.js";
import { sanitizeUser } from "../utils/sanitizeUser.js";
import { assertCan } from "./permissionService.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateProfile({ fullName, role, email }) {
    if (String(fullName ?? "").trim().length < 2)
        throw new AppError("errors.invalidInput");
    if (!ROLE_IDS.includes(role)) throw new AppError("errors.invalidInput");
    if (email && !EMAIL.test(email)) throw new AppError("errors.invalidInput");
}

function validatePassword(password) {
    if (String(password ?? "").length < PASSWORD_MIN_LENGTH)
        throw new AppError("errors.invalidInput");
}

// সাধারণ অ্যাডমিন সুপার অ্যাডমিনকে নিয়ন্ত্রণ করতে পারবে না
function assertCanTouchRole(actor, role) {
    if (role === SUPER_ADMIN && actor.role !== SUPER_ADMIN)
        throw new AppError("errors.notAllowed");
}

async function requireTarget(actor, id) {
    const target = await userRepository.getById(id);
    if (!target || target.archivedAt) throw new AppError("errors.notFound");
    assertCanTouchRole(actor, target.role);
    return target;
}

// শেষ সক্রিয় সুপার অ্যাডমিনকে হারানো যাবে না, নইলে সিস্টেমে কেউ ঢুকতে পারবে না
async function assertNotLastSuperAdmin(target) {
    if (target.role !== SUPER_ADMIN) return;
    const all = await userRepository.getAll();
    const others = all.filter(
        (u) =>
            u.id !== target.id &&
            u.role === SUPER_ADMIN &&
            u.status === "active",
    );
    if (others.length === 0) throw new AppError("errors.lastSuperAdmin");
}

// ---- Non-mutating ----
export async function listUsers(actor) {
    await assertCan(actor, PERMISSIONS.USERS_VIEW);
    return (await userRepository.getAll()).map(sanitizeUser);
}

// ---- Mutating ----
export async function createUser(data, actor) {
    await assertCan(actor, PERMISSIONS.USERS_MANAGE);
    validateProfile(data);
    validatePassword(data.password);
    const username = String(data.username ?? "").trim();
    if (!USERNAME_PATTERN.test(username))
        throw new AppError("errors.invalidInput");
    assertCanTouchRole(actor, data.role);
    if (await userRepository.findByUsername(username))
        throw new AppError("errors.usernameTaken");

    const user = await userRepository.create(
        {
            fullName: data.fullName.trim(),
            username: username.toLowerCase(),
            email: (data.email ?? "").trim(),
            phone: (data.phone ?? "").trim(),
            role: data.role,
            status: "active",
            passwordHash: await hashPassword(data.password),
            failedAttempts: 0,
            lockedUntil: null,
            lastLoginAt: null,
        },
        actor.id,
    );
    return sanitizeUser(user);
}

export async function updateUser(id, data, actor) {
    await assertCan(actor, PERMISSIONS.USERS_MANAGE);
    const target = await requireTarget(actor, id);
    validateProfile(data);
    assertCanTouchRole(actor, data.role);
    if (target.role === SUPER_ADMIN && data.role !== SUPER_ADMIN)
        await assertNotLastSuperAdmin(target);
    const updated = await userRepository.update(
        id,
        {
            fullName: data.fullName.trim(),
            email: (data.email ?? "").trim(),
            phone: (data.phone ?? "").trim(),
            role: data.role,
        },
        actor.id,
    );
    return sanitizeUser(updated);
}

export async function setUserStatus(id, status, actor) {
    await assertCan(actor, PERMISSIONS.USERS_MANAGE);
    if (!["active", "suspended"].includes(status))
        throw new AppError("errors.invalidInput");
    const target = await requireTarget(actor, id);
    if (status === "suspended") {
        if (target.id === actor.id) throw new AppError("errors.cannotSelf");
        await assertNotLastSuperAdmin(target);
    }
    return sanitizeUser(await userRepository.update(id, { status }, actor.id));
}

export async function resetUserPassword(id, newPassword, actor) {
    await assertCan(actor, PERMISSIONS.USERS_MANAGE);
    const target = await requireTarget(actor, id);
    validatePassword(newPassword);
    await userRepository.update(
        target.id,
        {
            passwordHash: await hashPassword(newPassword),
            failedAttempts: 0,
            lockedUntil: null,
        },
        actor.id,
    );
}

export async function archiveUser(id, actor) {
    await assertCan(actor, PERMISSIONS.USERS_MANAGE);
    const target = await requireTarget(actor, id);
    if (target.id === actor.id) throw new AppError("errors.cannotSelf");
    await assertNotLastSuperAdmin(target);
    await userRepository.archive(id, actor.id);
}
