import {
    EMPLOYEE_DOCUMENT_TYPES,
    EMPLOYEE_ID_PREFIX,
    EMPLOYEE_STATUSES,
    EMPLOYEE_TYPES,
    MAX_DOCUMENTS_PER_EMPLOYEE,
} from "../constants/employees.js";
import { PERMISSIONS } from "../constants/permissions.js";
import { employeeSchema } from "../modules/employees/schemas/employeeSchema.js";
import { employeeDocumentRepository } from "../repositories/employeeDocumentRepository.js";
import { employeePhotoRepository } from "../repositories/employeePhotoRepository.js";
import { employeeRepository } from "../repositories/employeeRepository.js";
import { AppError } from "../utils/AppError.js";
import { isFutureDateStr, isValidDateStr } from "../utils/date.js";
import { assertValidDocumentFile } from "./documentRules.js";
import { assertCan } from "./permissionService.js";

const digits = (v) => String(v ?? "").replace(/\D/g, "");
const present = ({ editHistory, ...employee }) => employee;

function parse(data) {
    const result = employeeSchema.safeParse(data);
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

function validPhoto(photo) {
    if (
        photo !== null &&
        !(
            typeof photo === "string" &&
            photo.startsWith("data:image/") &&
            photo.length < 150000
        )
    )
        throw new AppError("errors.invalidFile");
    return photo;
}

// শিক্ষকের জন্য বিষয় ও হিফজ-উস্তাদ চিহ্ন; কর্মীর জন্য এই দুটি ফাঁকা থাকে
const shapeByType = (values, type) =>
    type === "teacher" ? values : (
        { ...values, subjects: "", isHifzUstad: false }
    );

function assertUniquePhone(values, all, selfId) {
    if (
        all.some(
            (e) => e.id !== selfId && digits(e.phone) === digits(values.phone),
        )
    )
        throw new AppError("errors.phoneTaken");
}

function nextEmployeeId(all, type) {
    const prefix = `${EMPLOYEE_ID_PREFIX[type]}-${new Date().getFullYear()}-`;
    const max = all
        .filter((e) => e.employeeId?.startsWith(prefix))
        .reduce(
            (m, e) =>
                Math.max(m, Number(e.employeeId.slice(prefix.length)) || 0),
            0,
        );
    return `${prefix}${String(max + 1).padStart(4, "0")}`;
}

async function requireEmployee(id) {
    const employee = await employeeRepository.getById(id);
    if (!employee || employee.archivedAt) throw new AppError("errors.notFound");
    return employee;
}

// ---- Non-mutating ----
export async function listEmployees(actor, type) {
    await assertCan(actor, PERMISSIONS.EMPLOYEES_VIEW);
    return (await employeeRepository.getAll())
        .filter((e) => !type || e.employeeType === type)
        .map(present);
}

export async function getEmployee(id, actor) {
    await assertCan(actor, PERMISSIONS.EMPLOYEES_VIEW);
    return present(await requireEmployee(id));
}

export async function getEmployeePhoto(id, actor) {
    await assertCan(actor, PERMISSIONS.EMPLOYEES_VIEW);
    return employeePhotoRepository.get(id);
}

export async function listDocuments(ownerRef, actor) {
    await assertCan(actor, PERMISSIONS.EMPLOYEES_VIEW);
    return (await employeeDocumentRepository.getAll())
        .filter((d) => d.ownerRef === ownerRef)
        .map(({ editHistory, ...doc }) => doc);
}

// ---- Mutating ----
export async function createEmployee(data, actor) {
    await assertCan(actor, PERMISSIONS.EMPLOYEES_MANAGE);
    if (!EMPLOYEE_TYPES.includes(data.employeeType))
        throw new AppError("errors.invalidInput");
    const type = data.employeeType;
    const values = shapeByType(parse(data), type);
    const photo = data.photo === undefined ? null : validPhoto(data.photo);
    const all = await employeeRepository.getAll({ includeArchived: true });
    assertUniquePhone(values, all, null);

    return guardStorage(async () => {
        const created = await employeeRepository.create(
            {
                ...values,
                employeeType: type,
                employeeId: nextEmployeeId(all, type),
                status: "active",
                exitDate: "",
                exitReason: "",
                hasPhoto: Boolean(photo),
                statusHistory: [],
            },
            actor.id,
        );
        if (photo) await employeePhotoRepository.set(created.id, photo);
        return present(created);
    });
}

export async function updateEmployee(id, data, actor) {
    await assertCan(actor, PERMISSIONS.EMPLOYEES_MANAGE);
    const target = await requireEmployee(id);
    const values = shapeByType(parse(data), target.employeeType); // ধরন (শিক্ষক/কর্মী) পরে বদলানো যায় না
    assertUniquePhone(
        values,
        await employeeRepository.getAll({ includeArchived: true }),
        id,
    );

    const photo = data.photo === undefined ? undefined : validPhoto(data.photo);
    const patch = {
        ...values,
        ...(photo !== undefined && { hasPhoto: Boolean(photo) }),
    };

    return guardStorage(async () => {
        const updated = await employeeRepository.update(id, patch, actor.id);
        if (photo) await employeePhotoRepository.set(id, photo);
        if (photo === null) await employeePhotoRepository.remove(id);
        return present(updated);
    });
}

// পদত্যাগ/বরখাস্ত/পুনরায় সক্রিয়: ইতিহাস থাকে, রেকর্ড মোছে না ("প্রাক্তন কর্মী" রেকর্ড)
export async function setEmployeeStatus(
    id,
    { status, exitDate = "", exitReason = "" },
    actor,
) {
    await assertCan(actor, PERMISSIONS.EMPLOYEES_MANAGE);
    if (!EMPLOYEE_STATUSES.includes(status))
        throw new AppError("errors.invalidInput");
    const target = await requireEmployee(id);
    if (target.status === status) throw new AppError("errors.invalidInput");

    let patch = { status, exitDate: "", exitReason: "" };
    if (status !== "active") {
        if (
            !isValidDateStr(exitDate) ||
            isFutureDateStr(exitDate) ||
            exitDate < target.joiningDate
        )
            throw new AppError("errors.invalidInput");
        patch = {
            status,
            exitDate,
            exitReason: String(exitReason).trim().slice(0, 500),
        };
    }
    const entry = {
        status,
        at: new Date().toISOString(),
        by: actor.id,
        byName: actor.fullName,
        exitDate: patch.exitDate,
        reason: patch.exitReason,
    };
    return present(
        await guardStorage(() =>
            employeeRepository.update(
                id,
                {
                    ...patch,
                    statusHistory: [...(target.statusHistory ?? []), entry],
                },
                actor.id,
            ),
        ),
    );
}

export async function archiveEmployee(id, actor) {
    await assertCan(actor, PERMISSIONS.EMPLOYEES_MANAGE);
    await requireEmployee(id);
    await employeeRepository.archive(id, actor.id);
}

export async function addDocument(ownerRef, doc, actor) {
    await assertCan(actor, PERMISSIONS.EMPLOYEES_MANAGE);
    await requireEmployee(ownerRef);
    if (!EMPLOYEE_DOCUMENT_TYPES.includes(doc.type))
        throw new AppError("errors.invalidInput");
    assertValidDocumentFile(doc);
    const existing = (await employeeDocumentRepository.getAll()).filter(
        (d) => d.ownerRef === ownerRef,
    );
    if (existing.length >= MAX_DOCUMENTS_PER_EMPLOYEE)
        throw new AppError("errors.tooManyDocuments");

    return guardStorage(async () => {
        const created = await employeeDocumentRepository.create(
            {
                ownerRef,
                type: doc.type,
                title: String(doc.title ?? "").trim() || doc.fileName,
                fileName: doc.fileName,
                mimeType: doc.mimeType,
                size: doc.size,
                dataUrl: doc.dataUrl,
            },
            actor.id,
        );
        const { editHistory, ...safe } = created;
        return safe;
    });
}

export async function removeDocument(docId, actor) {
    await assertCan(actor, PERMISSIONS.EMPLOYEES_MANAGE);
    const doc = await employeeDocumentRepository.getById(docId);
    if (!doc || doc.archivedAt) throw new AppError("errors.notFound");
    await employeeDocumentRepository.archive(docId, actor.id);
}
