import { CLASS_KEYS } from "../constants/academic.js";
import { PERMISSIONS } from "../constants/permissions.js";
import { dictionaries } from "../i18n/index.js";
import {
    classSchema,
    sectionSchema,
} from "../modules/academics/schemas/academicSchemas.js";
import { applicationRepository } from "../repositories/applicationRepository.js";
import { classRepository } from "../repositories/classRepository.js";
import { employeeRepository } from "../repositories/employeeRepository.js";
import { sectionRepository } from "../repositories/sectionRepository.js";
import { studentRepository } from "../repositories/studentRepository.js";
import { AppError } from "../utils/AppError.js";
import { generateId } from "../utils/id.js";
import { assertCan } from "./permissionService.js";

const norm = (v) =>
    String(v ?? "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
const present = ({ editHistory, ...record }) => record;
const byOrder = (a, b) => a.order - b.order;

function parseWith(schema, data) {
    const result = schema.safeParse(data);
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

const activeStudents = async () =>
    (await studentRepository.getAll()).filter((s) => s.status === "active");

async function requireClass(key) {
    const cls = (await classRepository.getAll()).find((c) => c.key === key);
    if (!cls) throw new AppError("errors.notFound");
    return cls;
}

async function requireSection(id) {
    const section = await sectionRepository.getById(id);
    if (!section || section.archivedAt) throw new AppError("errors.notFound");
    return section;
}

async function assertValidTeacher(ref, selfSectionId) {
    if (!ref) return "";
    const teacher = await employeeRepository.getById(ref);
    if (
        !teacher ||
        teacher.archivedAt ||
        teacher.employeeType !== "teacher" ||
        teacher.status !== "active"
    )
        throw new AppError("errors.invalidTeacher");
    const taken = (await sectionRepository.getAll()).some(
        (s) => s.id !== selfSectionId && s.classTeacherRef === ref,
    );
    if (taken) throw new AppError("errors.teacherAlreadyAssigned");
    return ref;
}

// ---- Mutating (সিড): প্রথমবার ক্লাস-তালিকা খালি থাকলে ডিফল্ট ক্লাসগুলো বসায়। এরপর আর কিছু করে না। ----
async function seedIfEmpty() {
    if ((await classRepository.getAll({ includeArchived: true })).length > 0)
        return false;
    for (const [i, key] of CLASS_KEYS.entries()) {
        await classRepository.create(
            {
                key,
                name: dictionaries.en.classNames[key],
                nameBn: dictionaries.bn.classNames[key],
                group: "general",
                order: i + 1,
            },
            "system",
        );
    }
    return true;
}

export async function ensureDefaultClasses(actor) {
    if (!actor) throw new AppError("errors.notAllowed");
    return guardStorage(seedIfEmpty);
}

// অন্য Service (শিক্ষার্থী/ভর্তি) ব্যবহার করে: শ্রেণিটি আছে ও আর্কাইভ হয়নি কি না
export async function assertActiveClass(classKey) {
    await guardStorage(seedIfEmpty);
    const cls = (await classRepository.getAll()).find(
        (c) => c.key === classKey,
    );
    if (!cls) throw new AppError("errors.invalidClass");
}

// ---- Non-mutating ----
// ফর্ম ও তালিকার নাম/বিকল্পের জন্য: যেকোনো সাইন-ইন করা ব্যবহারকারী পায় (শিক্ষক/ফি ইত্যাদি তথ্য ছাড়া)
export async function getClassOptions(actor) {
    if (!actor) throw new AppError("errors.notAllowed");
    const classes = (await classRepository.getAll())
        .sort(byOrder)
        .map(({ key, name, nameBn, group, order }) => ({
            key,
            name,
            nameBn,
            group,
            order,
        }));
    const sections = (await sectionRepository.getAll()).map(
        ({ id, classKey, name }) => ({ id, classKey, name }),
    );
    return { classes, sections };
}

export async function listTeacherOptions(actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_MANAGE);
    return (await employeeRepository.getAll())
        .filter((e) => e.employeeType === "teacher" && e.status === "active")
        .map(({ id, employeeId, fullName }) => ({ id, employeeId, fullName }))
        .sort((a, b) => a.fullName.localeCompare(b.fullName));
}

export async function listClassOverview(actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_VIEW);
    const [classes, sections, students, employees] = await Promise.all([
        classRepository.getAll(),
        sectionRepository.getAll(),
        activeStudents(),
        employeeRepository.getAll(),
    ]);
    const teacherName = new Map(employees.map((e) => [e.id, e.fullName]));
    return classes.sort(byOrder).map((c) => {
        const classStudents = students.filter((s) => s.className === c.key);
        const secs = sections
            .filter((s) => s.classKey === c.key)
            .sort((a, b) =>
                a.name.localeCompare(b.name, undefined, { numeric: true }),
            )
            .map((s) => ({
                ...present(s),
                teacherName: teacherName.get(s.classTeacherRef) ?? "",
                students: classStudents.filter(
                    (st) => norm(st.section) === norm(s.name),
                ).length,
            }));
        return {
            ...present(c),
            sections: secs,
            students: classStudents.length,
            capacity: secs.reduce((sum, s) => sum + s.capacity, 0),
        };
    });
}

// ---- Mutating ----
export async function createClass(data, actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_MANAGE);
    const values = parseWith(classSchema, data);
    await guardStorage(seedIfEmpty);
    const all = await classRepository.getAll();
    if (all.some((c) => norm(c.name) === norm(values.name)))
        throw new AppError("errors.classNameTaken");
    const order = all.reduce((m, c) => Math.max(m, c.order), 0) + 1;
    return present(
        await guardStorage(() =>
            classRepository.create(
                { ...values, key: `cls_${generateId("k").slice(-8)}`, order },
                actor.id,
            ),
        ),
    );
}

export async function updateClass(key, data, actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_MANAGE);
    const target = await requireClass(key);
    const values = parseWith(classSchema, data);
    if (
        (await classRepository.getAll()).some(
            (c) => c.key !== key && norm(c.name) === norm(values.name),
        )
    )
        throw new AppError("errors.classNameTaken");
    return present(
        await guardStorage(() =>
            classRepository.update(target.id, values, actor.id),
        ),
    ); // key বদলায় না
}

export async function moveClass(key, direction, actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_MANAGE);
    if (!["up", "down"].includes(direction))
        throw new AppError("errors.invalidInput");
    const list = (await classRepository.getAll()).sort(byOrder);
    const i = list.findIndex((c) => c.key === key);
    if (i === -1) throw new AppError("errors.notFound");
    const j = direction === "up" ? i - 1 : i + 1;
    if (j < 0 || j >= list.length) return;
    await guardStorage(async () => {
        await classRepository.update(
            list[i].id,
            { order: list[j].order },
            actor.id,
            { track: false },
        );
        await classRepository.update(
            list[j].id,
            { order: list[i].order },
            actor.id,
            { track: false },
        );
    });
}

export async function archiveClass(key, actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_MANAGE);
    const target = await requireClass(key);
    const hasStudents = (await studentRepository.getAll()).some(
        (s) => s.className === key,
    );
    const hasApplications = (await applicationRepository.getAll()).some(
        (a) =>
            a.appliedClass === key &&
            a.status !== "rejected" &&
            a.status !== "enrolled",
    );
    if (hasStudents || hasApplications) throw new AppError("errors.classInUse");
    await guardStorage(async () => {
        for (const s of (await sectionRepository.getAll()).filter(
            (s) => s.classKey === key,
        ))
            await sectionRepository.archive(s.id, actor.id);
        await classRepository.archive(target.id, actor.id);
    });
}

export async function createSection(classKey, data, actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_MANAGE);
    await requireClass(classKey);
    const values = parseWith(sectionSchema, data);
    if (
        (await sectionRepository.getAll()).some(
            (s) =>
                s.classKey === classKey && norm(s.name) === norm(values.name),
        )
    )
        throw new AppError("errors.sectionNameTaken");
    const classTeacherRef = await assertValidTeacher(
        values.classTeacherRef,
        null,
    );
    return present(
        await guardStorage(() =>
            sectionRepository.create(
                {
                    ...values,
                    capacity: Number(values.capacity),
                    classTeacherRef,
                    classKey,
                },
                actor.id,
            ),
        ),
    );
}

export async function updateSection(id, data, actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_MANAGE);
    const target = await requireSection(id);
    const values = parseWith(sectionSchema, data);
    const siblings = (await sectionRepository.getAll()).filter(
        (s) => s.classKey === target.classKey && s.id !== id,
    );
    if (siblings.some((s) => norm(s.name) === norm(values.name)))
        throw new AppError("errors.sectionNameTaken");
    // নাম বদলালে শিক্ষার্থীদের শাখা-লেখা মিলবে না, তাই শিক্ষার্থী থাকলে নাম বদলানো যায় না
    if (norm(values.name) !== norm(target.name)) {
        const used = (await studentRepository.getAll()).some(
            (s) =>
                s.className === target.classKey &&
                norm(s.section) === norm(target.name),
        );
        if (used) throw new AppError("errors.sectionInUse");
    }
    const classTeacherRef = await assertValidTeacher(
        values.classTeacherRef,
        id,
    );
    return present(
        await guardStorage(() =>
            sectionRepository.update(
                id,
                {
                    ...values,
                    capacity: Number(values.capacity),
                    classTeacherRef,
                },
                actor.id,
            ),
        ),
    );
}

export async function archiveSection(id, actor) {
    await assertCan(actor, PERMISSIONS.ACADEMICS_MANAGE);
    const target = await requireSection(id);
    const used = (await studentRepository.getAll()).some(
        (s) =>
            s.className === target.classKey &&
            norm(s.section) === norm(target.name),
    );
    if (used) throw new AppError("errors.sectionInUse");
    await sectionRepository.archive(id, actor.id);
}
