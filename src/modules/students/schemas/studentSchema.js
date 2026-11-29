import { z } from "zod";
import {
    BLOOD_GROUPS,
    GENDERS,
    RESIDENCY,
} from "../../../constants/academic.js";
import {
    enumOf,
    optionalPhone,
    optionalText,
    pastDate,
    requiredPhone,
    requiredText,
} from "../../../utils/validators.js";

export const studentSchema = z.object({
    fullName: requiredText(2),
    dob: pastDate,
    gender: enumOf(GENDERS),
    bloodGroup: z
        .string()
        .refine(
            (v) => v === "" || BLOOD_GROUPS.includes(v),
            "validation.required",
        ),
    address: optionalText,
    fatherName: requiredText(2),
    fatherPhone: optionalPhone,
    fatherOccupation: optionalText,
    motherName: optionalText,
    motherPhone: optionalPhone,
    guardianName: optionalText,
    guardianRelation: optionalText,
    guardianPhone: requiredPhone,
    emergencyName: optionalText,
    emergencyPhone: optionalPhone,
    previousSchool: optionalText,
    admissionNo: optionalText,
    rollNo: z.string().trim().regex(/^\d*$/, "validation.number"),
    className: requiredText(1), // শ্রেণির key; আছে কি না Service যাচাই করে
    section: optionalText,
    session: z
        .string()
        .trim()
        .regex(/^\d{4}$/, "validation.sessionFormat"),
    residency: enumOf(RESIDENCY),
    isHifz: z.boolean(),
    allergies: optionalText,
    medicalNotes: optionalText,
});

export const studentDefaults = () => ({
    fullName: "",
    dob: "",
    gender: "",
    bloodGroup: "",
    address: "",
    fatherName: "",
    fatherPhone: "",
    fatherOccupation: "",
    motherName: "",
    motherPhone: "",
    guardianName: "",
    guardianRelation: "",
    guardianPhone: "",
    emergencyName: "",
    emergencyPhone: "",
    previousSchool: "",
    admissionNo: "",
    rollNo: "",
    className: "",
    section: "",
    session: String(new Date().getFullYear()),
    residency: "day",
    isHifz: false,
    allergies: "",
    medicalNotes: "",
});
