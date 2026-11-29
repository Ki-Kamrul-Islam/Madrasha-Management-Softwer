import { PERMISSIONS } from "../constants/permissions.js";
import { ROLE_IDS } from "../constants/roles.js";
import { loginHistoryRepository } from "../repositories/loginHistoryRepository.js";
import { employeeAttendanceRepository } from "../repositories/employeeAttendanceRepository.js";
import { employeeRepository } from "../repositories/employeeRepository.js";
import { studentRepository } from "../repositories/studentRepository.js";
import { userRepository } from "../repositories/userRepository.js";
import { todayStr } from "../utils/date.js";
import { assertCan, hasPermission } from "./permissionService.js";

const dayKey = (value) => {
    const d = new Date(value);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// ---- Non-mutating: শুধু সংরক্ষিত তথ্য থেকে হিসাব করে, কিছু বদলায় না ----
export async function getUserOverview(actor) {
    await assertCan(actor, PERMISSIONS.USERS_VIEW);
    const [users, history] = await Promise.all([
        userRepository.getAll(),
        loginHistoryRepository.getAll(),
    ]);

    const byRole = ROLE_IDS.map((role) => ({
        role,
        count: users.filter((u) => u.role === role).length,
    })).filter((r) => r.count > 0);

    const perDay = [...Array(7)].map((_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        const key = dayKey(date);
        const items = history.filter(
            (h) => h.reason !== "logout" && dayKey(h.at) === key,
        );
        return {
            date: date.toISOString(),
            success: items.filter((h) => h.success).length,
            failed: items.filter((h) => !h.success).length,
        };
    });

    const recent = [...history]
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 8)
        .map(({ id, username, success, reason, at }) => ({
            id,
            username,
            success,
            reason,
            at,
        }));

    return {
        total: users.length,
        active: users.filter((u) => u.status === "active").length,
        suspended: users.filter((u) => u.status === "suspended").length,
        loginsToday: perDay[6].success,
        byRole,
        perDay,
        recent,
    };
}

// ---- Non-mutating ----
export async function getStudentOverview(actor) {
    await assertCan(actor, PERMISSIONS.STUDENTS_VIEW);
    const active = (await studentRepository.getAll()).filter(
        (s) => s.status === "active",
    );
    return {
        total: active.length,
        residential: active.filter((s) => s.residency === "residential").length,
        day: active.filter((s) => s.residency === "day").length,
        hifz: active.filter((s) => s.isHifz).length,
    };
}

// ---- Non-mutating ----
export async function getEmployeeOverview(actor) {
    await assertCan(actor, PERMISSIONS.EMPLOYEES_VIEW);
    const active = (await employeeRepository.getAll()).filter(
        (e) => e.status === "active",
    );
    const result = {
        teachers: active.filter((e) => e.employeeType === "teacher").length,
        staff: active.filter((e) => e.employeeType === "staff").length,
        attendanceToday: null,
    };
    // আজকের হাজিরা শুধু যার হাজিরার অনুমতি আছে তাকে; কেউ হাজিরা না নিলে marked = 0
    if (await hasPermission(actor, PERMISSIONS.EMPLOYEES_ATTENDANCE)) {
        const today = todayStr();
        const entries = Object.values(
            (await employeeAttendanceRepository.getMonth(today.slice(0, 7)))[
                today
            ] ?? {},
        );
        result.attendanceToday = {
            marked: entries.length,
            present: entries.filter(
                (e) => e.status === "present" || e.status === "late",
            ).length,
            absent: entries.filter((e) => e.status === "absent").length,
        };
    }
    return result;
}
