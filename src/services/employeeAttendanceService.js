import { ATTENDANCE_STATUSES } from "../constants/employees.js";
import { PERMISSIONS } from "../constants/permissions.js";
import { employeeAttendanceRepository } from "../repositories/employeeAttendanceRepository.js";
import { employeeRepository } from "../repositories/employeeRepository.js";
import { AppError } from "../utils/AppError.js";
import {
    isFutureDateStr,
    isValidDateStr,
    isValidMonthStr,
} from "../utils/date.js";
import { assertCan } from "./permissionService.js";

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const guard = (actor) => assertCan(actor, PERMISSIONS.EMPLOYEES_ATTENDANCE);
const sameEntry = (a, b) =>
    a &&
    a.status === b.status &&
    a.checkIn === b.checkIn &&
    a.checkOut === b.checkOut &&
    a.remarks === b.remarks;

function requireDate(date) {
    if (!isValidDateStr(date) || isFutureDateStr(date))
        throw new AppError("errors.invalidInput");
}
function requireMonth(month) {
    if (!isValidMonthStr(month)) throw new AppError("errors.invalidInput");
}

const emptyCounts = () =>
    Object.fromEntries(ATTENDANCE_STATUSES.map((s) => [s, 0]));

// উপস্থিতির হার = (উপস্থিত + দেরি + ½ × অর্ধদিবস) ÷ চিহ্নিত দিন (ছুটি বাদে)
function summarize(counts) {
    const marked =
        counts.present + counts.absent + counts.late + counts.half_day;
    return {
        marked,
        rate:
            marked === 0 ? null : (
                Math.round(
                    ((counts.present + counts.late + counts.half_day * 0.5) /
                        marked) *
                        1000,
                ) / 10
            ),
    };
}

// ---- Non-mutating ----
export async function listRoster(actor, type) {
    await guard(actor);
    return (await employeeRepository.getAll())
        .filter(
            (e) => e.status === "active" && (!type || e.employeeType === type),
        )
        .map(
            ({
                id,
                employeeId,
                fullName,
                employeeType,
                designation,
                joiningDate,
            }) => ({
                id,
                employeeId,
                fullName,
                employeeType,
                designation,
                joiningDate,
            }),
        )
        .sort((a, b) => a.fullName.localeCompare(b.fullName));
}

export async function getDayAttendance(date, actor) {
    await guard(actor);
    requireDate(date);
    return (
        (await employeeAttendanceRepository.getMonth(date.slice(0, 7)))[date] ??
        {}
    );
}

export async function getMonthSummary(month, actor, type) {
    await guard(actor);
    requireMonth(month);
    const data = await employeeAttendanceRepository.getMonth(month);
    const counts = {};
    for (const day of Object.values(data)) {
        for (const [ref, entry] of Object.entries(day)) {
            counts[ref] ??= emptyCounts();
            counts[ref][entry.status] += 1;
        }
    }
    return (await employeeRepository.getAll())
        .filter(
            (e) =>
                (!type || e.employeeType === type) &&
                (e.status === "active" || counts[e.id]),
        )
        .map((e) => {
            const c = counts[e.id] ?? emptyCounts();
            return {
                employeeRef: e.id,
                employeeId: e.employeeId,
                fullName: e.fullName,
                employeeType: e.employeeType,
                counts: c,
                ...summarize(c),
            };
        })
        .sort((a, b) => a.fullName.localeCompare(b.fullName));
}

export async function getEmployeeMonthDetail(employeeRef, month, actor) {
    await guard(actor);
    requireMonth(month);
    const data = await employeeAttendanceRepository.getMonth(month);
    const days = Object.entries(data)
        .filter(([, day]) => day[employeeRef])
        .map(([date, day]) => ({ date, ...day[employeeRef] }))
        .sort((a, b) => a.date.localeCompare(b.date));
    const counts = emptyCounts();
    days.forEach((d) => (counts[d.status] += 1));
    return { days, counts, ...summarize(counts) };
}

// ---- Mutating ----
// entries: [{ employeeRef, status, checkIn, checkOut, remarks }]। কোনো একটি ভুল হলে পুরোটাই বাতিল।
// অপরিবর্তিত সারি আগের "কে/কখন" তথ্যসহই থাকে।
export async function saveDayAttendance(date, entries, actor) {
    await guard(actor);
    requireDate(date);
    if (!Array.isArray(entries) || entries.length === 0 || entries.length > 500)
        throw new AppError("errors.invalidInput");

    const employees = new Map(
        (await employeeRepository.getAll()).map((e) => [e.id, e]),
    );
    const existing =
        (await employeeAttendanceRepository.getMonth(date.slice(0, 7)))[date] ??
        {};
    const now = new Date().toISOString();
    const toSave = {};

    for (const raw of entries) {
        const employee = employees.get(raw.employeeRef);
        const entry = {
            status: raw.status,
            checkIn: raw.checkIn ?? "",
            checkOut: raw.checkOut ?? "",
            remarks: String(raw.remarks ?? "").trim(),
        };
        if (
            !employee ||
            employee.archivedAt ||
            employee.status !== "active" ||
            date < employee.joiningDate
        )
            throw new AppError("errors.invalidInput");
        if (
            !ATTENDANCE_STATUSES.includes(entry.status) ||
            entry.remarks.length > 200
        )
            throw new AppError("errors.invalidInput");
        for (const t of [entry.checkIn, entry.checkOut])
            if (t !== "" && !TIME.test(t))
                throw new AppError("errors.invalidTime");
        if (entry.checkIn && entry.checkOut && entry.checkOut < entry.checkIn)
            throw new AppError("errors.invalidTime");
        if (!sameEntry(existing[raw.employeeRef], entry))
            toSave[raw.employeeRef] = {
                ...entry,
                by: actor.id,
                byName: actor.fullName,
                at: now,
            };
    }

    if (Object.keys(toSave).length > 0) {
        try {
            await employeeAttendanceRepository.saveDay(date, toSave);
        } catch {
            throw new AppError("errors.storageFull");
        }
    }
    return { ...existing, ...toSave };
}
