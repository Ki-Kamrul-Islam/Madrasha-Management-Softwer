import { z } from "zod";
import { GENDERS, RESIDENCY } from "../../../constants/academic.js";
import {
    enumOf,
    optionalText,
    pastDate,
    requiredPhone,
    requiredText,
} from "../../../utils/validators.js";

export const applicationSchema = z.object({
    fullName: requiredText(2),
    dob: pastDate,
    gender: enumOf(GENDERS),
    appliedClass: requiredText(1), // শ্রেণির key; আছে কি না Service যাচাই করে
    applicationDate: pastDate,
    residency: enumOf(RESIDENCY),
    isHifz: z.boolean(),
    fatherName: requiredText(2),
    motherName: optionalText,
    guardianPhone: requiredPhone,
    address: optionalText,
    previousSchool: optionalText,
});

export const applicationDefaults = () => ({
    fullName: "",
    dob: "",
    gender: "",
    appliedClass: "",
    applicationDate: new Date().toISOString().slice(0, 10),
    residency: "day",
    isHifz: false,
    fatherName: "",
    motherName: "",
    guardianPhone: "",
    address: "",
    previousSchool: "",
});
