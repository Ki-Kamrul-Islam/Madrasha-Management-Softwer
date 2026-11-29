import {
    LOCK_MINUTES,
    MAX_FAILED_ATTEMPTS,
    PASSWORD_MIN_LENGTH,
    SESSION_HOURS,
    USERNAME_PATTERN,
} from "../constants/authRules.js";
import { SUPER_ADMIN } from "../constants/roles.js";
import { loginHistoryRepository } from "../repositories/loginHistoryRepository.js";
import { sessionRepository } from "../repositories/sessionRepository.js";
import { userRepository } from "../repositories/userRepository.js";
import { AppError } from "../utils/AppError.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { sanitizeUser } from "../utils/sanitizeUser.js";

const minutesFromNow = (m) => new Date(Date.now() + m * 60000).toISOString();
const hoursFromNow = (h) => new Date(Date.now() + h * 3600000).toISOString();

const logAttempt = (userId, username, success, reason) =>
    loginHistoryRepository.create(
        { userId, username, success, reason, at: new Date().toISOString() },
        "system",
    );

// ---- Non-mutating ----
export async function needsSetup() {
    const users = await userRepository.getAll({ includeArchived: true });
    return users.length === 0;
}

export async function restoreSession() {
    const session = sessionRepository.get();
    if (!session || new Date(session.expiresAt) <= new Date()) {
        sessionRepository.clear();
        return null;
    }
    const user = await userRepository.getById(session.userId);
    if (!user || user.archivedAt || user.status !== "active") {
        sessionRepository.clear();
        return null;
    }
    return sanitizeUser(user);
}

// ---- Mutating ----
export async function setupFirstAdmin({ fullName, username, password }) {
    if (!(await needsSetup())) throw new AppError("errors.setupDone");
    const name = String(fullName ?? "").trim();
    const uname = String(username ?? "").trim();
    if (
        name.length < 2 ||
        !USERNAME_PATTERN.test(uname) ||
        String(password ?? "").length < PASSWORD_MIN_LENGTH
    ) {
        throw new AppError("errors.invalidInput");
    }
    await userRepository.create(
        {
            fullName: name,
            username: uname.toLowerCase(),
            email: "",
            phone: "",
            role: SUPER_ADMIN,
            status: "active",
            passwordHash: await hashPassword(password),
            failedAttempts: 0,
            lockedUntil: null,
            lastLoginAt: null,
        },
        "setup",
    );
    return login(uname, password);
}

export async function login(usernameInput, password) {
    const username = String(usernameInput ?? "")
        .trim()
        .toLowerCase();
    const user = await userRepository.findByUsername(username);

    if (!user || user.archivedAt) {
        await logAttempt(null, username, false, "unknown");
        throw new AppError("errors.invalidCredentials");
    }
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        await logAttempt(user.id, username, false, "locked");
        throw new AppError("errors.accountLocked");
    }

    if (!(await verifyPassword(String(password ?? ""), user.passwordHash))) {
        const attempts = (user.failedAttempts ?? 0) + 1;
        const lock = attempts >= MAX_FAILED_ATTEMPTS;
        await userRepository.update(
            user.id,
            {
                failedAttempts: lock ? 0 : attempts,
                lockedUntil: lock ? minutesFromNow(LOCK_MINUTES) : null,
            },
            "system",
            { track: false },
        );
        await logAttempt(
            user.id,
            username,
            false,
            lock ? "locked-now" : "wrong-password",
        );
        throw new AppError("errors.invalidCredentials");
    }

    // স্ট্যাটাস পাসওয়ার্ড মিললে তবেই জানানো হয়, যাতে অনুমানকারী কিছু না বুঝতে পারে
    if (user.status !== "active") {
        await logAttempt(user.id, username, false, "suspended");
        throw new AppError("errors.accountSuspended");
    }

    const updated = await userRepository.update(
        user.id,
        {
            failedAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date().toISOString(),
        },
        user.id,
        { track: false },
    );
    sessionRepository.set({
        userId: user.id,
        expiresAt: hoursFromNow(SESSION_HOURS),
    });
    await logAttempt(user.id, username, true, "ok");
    return sanitizeUser(updated);
}

export async function logout(user) {
    sessionRepository.clear();
    if (user)
        await loginHistoryRepository.create(
            {
                userId: user.id,
                username: user.username,
                success: true,
                reason: "logout",
                at: new Date().toISOString(),
            },
            "system",
        );
}
