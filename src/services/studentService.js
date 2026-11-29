import {
    DOCUMENT_MIME_TYPES,
    DOCUMENT_TYPES,
    MAX_DOCUMENT_BYTES,
    MAX_DOCUMENTS_PER_STUDENT,
    STUDENT_STATUSES,
} from "../constants/academic.js";
import { PERMISSIONS } from "../constants/permissions.js";
import { studentSchema } from "../modules/students/schemas/studentSchema.js";
import { studentDocumentRepository } from "../repositories/studentDocumentRepository.js";
import { studentPhotoRepository } from "../repositories/studentPhotoRepository.js";
import { studentRepository } from "../repositories/studentRepository.js";
import { AppError } from "../utils/AppError.js";
import {
    getApplicationForEnrollment,
    markEnrolled,
} from "./admissionService.js";
import { assertActiveClass } from "./classService.js";
import { assertCan, hasPermission } from "./permissionService.js";

const MEDICAL_FIELDS = ["allergies", "medicalNotes"];
const norm = (v) =>
    String(v ?? "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
const identityKey = (s) => `${norm(s.fullName)}|${s.dob}|${norm(s.fatherName)}`;

// ---- helpers ----
function parse(data) {
    const result = studentSchema.safeParse(data);
    if (!result.success) throw new AppError("errors.invalidInput");
    return result.data;
}

// সংবেদনশীল (medical) তথ্য অনুমতি ছাড়া UI-তে পৌঁছায় না
function present(student, canMedical) {
    const { editHistory, ...safe } = student;
    if (!canMedical) MEDICAL_FIELDS.forEach((f) => delete safe[f]);
    return safe;
}

// LocalStorage ভরে গেলে স্পষ্ট বার্তা
async function guardStorage(fn) {
    try {
        return await fn();
    } catch (err) {
        throw err instanceof AppError ? err : (
                new AppError("errors.storageFull")
            );
    }
}

function assertUnique(values, all, selfId) {
    const others = all.filter((s) => s.id !== selfId);
    if (others.some((s) => identityKey(s) === identityKey(values)))
        throw new AppError("errors.duplicateStudent");
    if (
        values.admissionNo &&
        others.some((s) => norm(s.admissionNo) === norm(values.admissionNo))
    )
        throw new AppError("errors.admissionNoTaken");
}

function nextStudentId(all) {
    const prefix = `STU-${new Date().getFullYear()}-`;
    const max = all
        .filter((s) => s.studentId?.startsWith(prefix))
        .reduce(
            (m, s) =>
                Math.max(m, Number(s.studentId.slice(prefix.length)) || 0),
            0,
        );
    return `${prefix}${String(max + 1).padStart(4, "0")}`;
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

async function requireStudent(id) {
    const student = await studentRepository.getById(id);
    if (!student || student.archivedAt) throw new AppError("errors.notFound");
    return student;
}

// ---- Non-mutating ----
export async function listStudents(actor) {
    await assertCan(actor, PERMISSIONS.STUDENTS_VIEW);
    const canMedical = await hasPermission(actor, PERMISSIONS.MEDICAL_VIEW);
    return (await studentRepository.getAll()).map((s) =>
        present(s, canMedical),
    );
}

export async function getStudent(id, actor) {
    await assertCan(actor, PERMISSIONS.STUDENTS_VIEW);
    return present(
        await requireStudent(id),
        await hasPermission(actor, PERMISSIONS.MEDICAL_VIEW),
    );
}

export async function getStudentPhoto(id, actor) {
    await assertCan(actor, PERMISSIONS.STUDENTS_VIEW);
    return studentPhotoRepository.get(id);
}

export async function listDocuments(studentRef, actor) {
    await assertCan(actor, PERMISSIONS.STUDENTS_VIEW);
    const canMedical = await hasPermission(actor, PERMISSIONS.MEDICAL_VIEW);
    const all = await studentDocumentRepository.getAll();
    return all
        .filter(
            (d) =>
                d.studentRef === studentRef &&
                (canMedical || d.type !== "medical"),
        )
        .map(({ editHistory, ...doc }) => doc);
}

// ---- Mutating ----
export async function createStudent(data, actor, { applicationId } = {}) {
    await assertCan(actor, PERMISSIONS.STUDENTS_EDIT);
    // আবেদন থেকে ভর্তি হলে আগে যাচাই: আবেদনটি অনুমোদিত কি না
    const application =
        applicationId ?
            await getApplicationForEnrollment(applicationId, actor)
        :   null;
    const values = parse(data);
    await assertActiveClass(values.className);
    const photo = data.photo === undefined ? null : validPhoto(data.photo);
    const canMedical = await hasPermission(actor, PERMISSIONS.MEDICAL_VIEW);
    const all = await studentRepository.getAll({ includeArchived: true });
    assertUnique(values, all, null);

    const record = {
        ...values,
        studentId: nextStudentId(all),
        status: "active",
        hasPhoto: Boolean(photo),
        academicHistory: [],
        statusHistory: [],
        ...(application && { applicationNo: application.applicationNo }),
    };
    if (!canMedical) MEDICAL_FIELDS.forEach((f) => (record[f] = ""));

    return guardStorage(async () => {
        const created = await studentRepository.create(record, actor.id);
        if (photo) await studentPhotoRepository.set(created.id, photo);
        if (application) await markEnrolled(application.id, created.id, actor);
        return present(created, canMedical);
    });
}

export async function updateStudent(id, data, actor) {
    await assertCan(actor, PERMISSIONS.STUDENTS_EDIT);
    const target = await requireStudent(id);
    const values = parse(data);
    await assertActiveClass(values.className);
    const canMedical = await hasPermission(actor, PERMISSIONS.MEDICAL_VIEW);
    assertUnique(
        values,
        await studentRepository.getAll({ includeArchived: true }),
        id,
    );

    const patch = { ...values };
    if (!canMedical) MEDICAL_FIELDS.forEach((f) => delete patch[f]);

    // শ্রেণি/শাখা বদলালে পুরোনোটি Academic History-তে জমা হয় (হারায় না)
    if (
        target.className !== values.className ||
        (target.section ?? "") !== values.section
    ) {
        patch.academicHistory = [
            ...(target.academicHistory ?? []),
            {
                className: target.className,
                section: target.section ?? "",
                session: target.session ?? "",
                rollNo: target.rollNo ?? "",
                changedAt: new Date().toISOString(),
                changedBy: actor.id,
            },
        ];
    }

    const photo = data.photo === undefined ? undefined : validPhoto(data.photo);
    if (photo !== undefined) patch.hasPhoto = Boolean(photo);

    return guardStorage(async () => {
        const updated = await studentRepository.update(id, patch, actor.id);
        if (photo) await studentPhotoRepository.set(id, photo);
        if (photo === null) await studentPhotoRepository.remove(id);
        return present(updated, canMedical);
    });
}

export async function setStudentStatus(id, status, actor) {
    await assertCan(actor, PERMISSIONS.STUDENTS_EDIT);
    if (!STUDENT_STATUSES.includes(status))
        throw new AppError("errors.invalidInput");
    const target = await requireStudent(id);
    if (target.status === status)
        return present(
            target,
            await hasPermission(actor, PERMISSIONS.MEDICAL_VIEW),
        );
    const entry = { status, at: new Date().toISOString(), by: actor.id };
    const updated = await guardStorage(() =>
        studentRepository.update(
            id,
            { status, statusHistory: [...(target.statusHistory ?? []), entry] },
            actor.id,
        ),
    );
    return present(
        updated,
        await hasPermission(actor, PERMISSIONS.MEDICAL_VIEW),
    );
}

export async function archiveStudent(id, actor) {
    await assertCan(actor, PERMISSIONS.STUDENTS_EDIT);
    await requireStudent(id);
    await studentRepository.archive(id, actor.id);
}

export async function addDocument(studentRef, doc, actor) {
    await assertCan(actor, PERMISSIONS.STUDENTS_EDIT);
    await requireStudent(studentRef);
    if (!DOCUMENT_TYPES.includes(doc.type))
        throw new AppError("errors.invalidInput");
    if (
        doc.type === "medical" &&
        !(await hasPermission(actor, PERMISSIONS.MEDICAL_VIEW))
    )
        throw new AppError("errors.notAllowed");
    if (
        !DOCUMENT_MIME_TYPES.includes(doc.mimeType) ||
        typeof doc.dataUrl !== "string" ||
        !doc.dataUrl.startsWith(`data:${doc.mimeType}`)
    )
        throw new AppError("errors.invalidFile");
    if (!(doc.size > 0) || doc.size > MAX_DOCUMENT_BYTES)
        throw new AppError("errors.fileTooLarge");

    const existing = (await studentDocumentRepository.getAll()).filter(
        (d) => d.studentRef === studentRef,
    );
    if (existing.length >= MAX_DOCUMENTS_PER_STUDENT)
        throw new AppError("errors.tooManyDocuments");

    return guardStorage(async () => {
        const created = await studentDocumentRepository.create(
            {
                studentRef,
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
    await assertCan(actor, PERMISSIONS.STUDENTS_EDIT);
    const doc = await studentDocumentRepository.getById(docId);
    if (!doc || doc.archivedAt) throw new AppError("errors.notFound");
    if (
        doc.type === "medical" &&
        !(await hasPermission(actor, PERMISSIONS.MEDICAL_VIEW))
    )
        throw new AppError("errors.notAllowed");
    await studentDocumentRepository.archive(docId, actor.id);
}
