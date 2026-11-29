import {
    ALLOWED_TRANSITIONS,
    APPLICATION_STATUSES,
} from "../constants/academic.js";
import { PERMISSIONS } from "../constants/permissions.js";
import { applicationSchema } from "../modules/admissions/schemas/applicationSchema.js";
import { applicationRepository } from "../repositories/applicationRepository.js";
import { studentRepository } from "../repositories/studentRepository.js";
import { AppError } from "../utils/AppError.js";
import { assertActiveClass } from "./classService.js";
import { assertCan } from "./permissionService.js";

const norm = (v) =>
    String(v ?? "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
const identityKey = (a) => `${norm(a.fullName)}|${a.dob}|${norm(a.fatherName)}`;
const present = ({ editHistory, ...application }) => application;
const historyEntry = (status, actor, note = "") => ({
    status,
    at: new Date().toISOString(),
    by: actor.id,
    byName: actor.fullName,
    note,
});

function parse(data) {
    const result = applicationSchema.safeParse(data);
    if (!result.success) throw new AppError("errors.invalidInput");
    return result.data;
}

async function guardStorage(fn) {
    try {
        return await fn();
    } catch (err) {
        throw err instanceof AppError ? err : (
                new AppError("errors.storageFull")
            );
    }
}

async function requireApplication(id) {
    const application = await applicationRepository.getById(id);
    if (!application || application.archivedAt)
        throw new AppError("errors.notFound");
    return application;
}

const requireEditable = (application) => {
    if (application.status === "enrolled") throw new AppError("errors.locked");
};

async function assertNoDuplicate(values, selfId) {
    const students = await studentRepository.getAll({ includeArchived: true });
    if (students.some((s) => identityKey(s) === identityKey(values)))
        throw new AppError("errors.alreadyStudent");
    const open = (await applicationRepository.getAll()).filter(
        (a) => a.id !== selfId && a.status !== "rejected",
    );
    if (open.some((a) => identityKey(a) === identityKey(values)))
        throw new AppError("errors.duplicateApplication");
}

function nextApplicationNo(all) {
    const prefix = `APP-${new Date().getFullYear()}-`;
    const max = all
        .filter((a) => a.applicationNo?.startsWith(prefix))
        .reduce(
            (m, a) =>
                Math.max(m, Number(a.applicationNo.slice(prefix.length)) || 0),
            0,
        );
    return `${prefix}${String(max + 1).padStart(4, "0")}`;
}

// মেধাক্রম: প্রতিটি শ্রেণিতে নম্বর অনুযায়ী (বাতিল হওয়া আবেদন বাদে); সমান নম্বরে সমান র‍্যাঙ্ক
function withRanks(list) {
    const rank = new Map();
    const byClass = {};
    list.filter((a) => a.testScore != null && a.status !== "rejected").forEach(
        (a) => (byClass[a.appliedClass] ??= []).push(a),
    );
    for (const items of Object.values(byClass)) {
        const sorted = [...items].sort((x, y) => y.testScore - x.testScore);
        sorted.forEach((a, i) =>
            rank.set(
                a.id,
                i > 0 && a.testScore === sorted[i - 1].testScore ?
                    rank.get(sorted[i - 1].id)
                :   i + 1,
            ),
        );
    }
    return list.map((a) => ({
        ...present(a),
        meritRank: rank.get(a.id) ?? null,
    }));
}

// ---- Non-mutating ----
export async function listApplications(actor) {
    await assertCan(actor, PERMISSIONS.ADMISSIONS_VIEW);
    return withRanks(await applicationRepository.getAll());
}

export async function getAdmissionOverview(actor) {
    await assertCan(actor, PERMISSIONS.ADMISSIONS_VIEW);
    const all = await applicationRepository.getAll();
    const counts = Object.fromEntries(
        APPLICATION_STATUSES.map((s) => [
            s,
            all.filter((a) => a.status === s).length,
        ]),
    );
    return { total: all.length, counts };
}

// ভর্তি নিশ্চিত করার আগে: আবেদনটি অনুমোদিত কি না যাচাই করে তথ্য ফেরত দেয় (কিছু বদলায় না)
export async function getApplicationForEnrollment(id, actor) {
    await assertCan(actor, PERMISSIONS.ADMISSIONS_MANAGE);
    const application = await requireApplication(id);
    if (application.status === "enrolled")
        throw new AppError("errors.alreadyEnrolled");
    if (application.status !== "approved")
        throw new AppError("errors.notApproved");
    return present(application);
}

// ---- Mutating ----
export async function createApplication(data, actor) {
    await assertCan(actor, PERMISSIONS.ADMISSIONS_MANAGE);
    const values = parse(data);
    await assertActiveClass(values.appliedClass);
    await assertNoDuplicate(values, null);
    const all = await applicationRepository.getAll({ includeArchived: true });
    const created = await guardStorage(() =>
        applicationRepository.create(
            {
                ...values,
                applicationNo: nextApplicationNo(all),
                status: "pending",
                testScore: null,
                studentRef: null,
                decisionHistory: [historyEntry("pending", actor)],
            },
            actor.id,
        ),
    );
    return present(created);
}

export async function updateApplication(id, data, actor) {
    await assertCan(actor, PERMISSIONS.ADMISSIONS_MANAGE);
    const target = await requireApplication(id);
    requireEditable(target);
    const values = parse(data);
    await assertActiveClass(values.appliedClass);
    await assertNoDuplicate(values, id);
    return present(
        await guardStorage(() =>
            applicationRepository.update(id, values, actor.id),
        ),
    );
}

export async function setApplicationStatus(id, status, note, actor) {
    await assertCan(actor, PERMISSIONS.ADMISSIONS_MANAGE);
    const target = await requireApplication(id);
    requireEditable(target);
    if (!ALLOWED_TRANSITIONS[target.status]?.includes(status))
        throw new AppError("errors.invalidTransition");
    const entry = historyEntry(
        status,
        actor,
        String(note ?? "")
            .trim()
            .slice(0, 500),
    );
    const updated = await guardStorage(() =>
        applicationRepository.update(
            id,
            { status, decisionHistory: [...target.decisionHistory, entry] },
            actor.id,
        ),
    );
    return present(updated);
}

export async function setTestScore(id, score, actor) {
    await assertCan(actor, PERMISSIONS.ADMISSIONS_MANAGE);
    const target = await requireApplication(id);
    requireEditable(target);
    let value = null;
    if (score !== null && score !== "" && score !== undefined) {
        value = Number(score);
        if (!Number.isFinite(value) || value < 0 || value > 100)
            throw new AppError("errors.invalidScore");
        value = Math.round(value * 100) / 100;
    }
    return present(
        await guardStorage(() =>
            applicationRepository.update(id, { testScore: value }, actor.id),
        ),
    );
}

export async function archiveApplication(id, actor) {
    await assertCan(actor, PERMISSIONS.ADMISSIONS_MANAGE);
    requireEditable(await requireApplication(id));
    await applicationRepository.archive(id, actor.id);
}

// শিক্ষার্থী তৈরি হওয়ার পর studentService এটি ডাকে: আবেদনকে "enrolled" করে শিক্ষার্থীর সঙ্গে জোড়ে
export async function markEnrolled(id, studentRef, actor) {
    await assertCan(actor, PERMISSIONS.ADMISSIONS_MANAGE);
    const target = await requireApplication(id);
    const entry = historyEntry("enrolled", actor);
    await applicationRepository.update(
        id,
        {
            status: "enrolled",
            studentRef,
            decisionHistory: [...target.decisionHistory, entry],
        },
        actor.id,
    );
}
