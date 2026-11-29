import { PERMISSIONS } from "../constants/permissions.js";
import { sessionSchema } from "../modules/academics/schemas/academicSchemas.js";
import { academicSessionRepository } from "../repositories/academicSessionRepository.js";
import { AppError } from "../utils/AppError.js";
import { assertCan } from "./permissionService.js";

const norm = (v) =>
    String(v ?? "")
        .trim()
        .toLowerCase();
const present = ({ editHistory, ...record }) => record;

function parse(data) {
    const result = sessionSchema.safeParse(data);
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

async function requireSession(id) {
    const session = await academicSessionRepository.getById(id);
    if (!session || session.archivedAt) throw new AppError("errors.notFound");
    return session;
}

function assertNoClash(values, all, selfId) {
    const others = all.filter((s) => s.id !== selfId);
    if (others.some((s) => norm(s.name) === norm(values.name)))
        throw new AppError("errors.sessionNameTaken");
    if (
        others.some(
            (s) =>
                s.startDate <= values.endDate && values.startDate <= s.endDate,
        )
    )
        throw new AppError("errors.sessionOverlap");
}

// ---- Non-mutating ----
export async function listSessions(actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_VIEW);
    return (await academicSessionRepository.getAll())
        .map(present)
        .sort((a, b) => b.startDate.localeCompare(a.startDate));
}

// ---- Mutating ----
export async function createSession(data, actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_MANAGE);
    const values = parse(data);
    const all = await academicSessionRepository.getAll();
    assertNoClash(values, all, null);
    // প্রথম সেশনটি নিজে থেকেই "বর্তমান" হয়
    const created = await guardStorage(() =>
        academicSessionRepository.create(
            { ...values, isCurrent: all.length === 0 },
            actor.id,
        ),
    );
    return present(created);
}

export async function updateSession(id, data, actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_MANAGE);
    await requireSession(id);
    const values = parse(data);
    assertNoClash(values, await academicSessionRepository.getAll(), id);
    return present(
        await guardStorage(() =>
            academicSessionRepository.update(id, values, actor.id),
        ),
    );
}

export async function setCurrentSession(id, actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_MANAGE);
    const target = await requireSession(id);
    if (target.isCurrent) return present(target);
    await guardStorage(async () => {
        for (const s of (await academicSessionRepository.getAll()).filter(
            (s) => s.isCurrent,
        ))
            await academicSessionRepository.update(
                s.id,
                { isCurrent: false },
                actor.id,
            );
        await academicSessionRepository.update(
            id,
            { isCurrent: true },
            actor.id,
        );
    });
}

export async function archiveSession(id, actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_MANAGE);
    const target = await requireSession(id);
    if (target.isCurrent) throw new AppError("errors.currentSession");
    await academicSessionRepository.archive(id, actor.id);
}
