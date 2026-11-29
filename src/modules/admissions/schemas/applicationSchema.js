import { z } from "zod";
import { CLASS_KEYS, GENDERS, RESIDENCY } from "../../../constants/academic.js";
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
    appliedClass: enumOf(CLASS_KEYS),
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
