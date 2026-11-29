import { z } from "zod";
import { BLOOD_GROUPS, GENDERS } from "../../../constants/academic.js";
import { EMPLOYMENT_TYPES } from "../../../constants/employees.js";
import {
    enumOf,
    optionalPhone,
    optionalText,
    pastDate,
    requiredPhone,
    requiredText,
} from "../../../utils/validators.js";

export const employeeSchema = z.object({
    fullName: requiredText(2),
    dob: pastDate,
    gender: enumOf(GENDERS),
    bloodGroup: z
        .string()
        .refine(
            (v) => v === "" || BLOOD_GROUPS.includes(v),
            "validation.required",
        ),
    phone: requiredPhone,
    email: z.string().trim().email("validation.email").or(z.literal("")),
    address: optionalText,
    emergencyName: optionalText,
    emergencyPhone: optionalPhone,
    designation: requiredText(2),
    department: optionalText,
    subjects: optionalText,
    qualification: optionalText,
    experienceYears: z
        .string()
        .trim()
        .regex(/^\d{0,2}$/, "validation.number"),
    previousInstitution: optionalText,
    joiningDate: pastDate,
    employmentType: enumOf(EMPLOYMENT_TYPES),
    isHifzUstad: z.boolean(),
});

export const employeeDefaults = () => ({
    fullName: "",
    dob: "",
    gender: "",
    bloodGroup: "",
    phone: "",
    email: "",
    address: "",
    emergencyName: "",
    emergencyPhone: "",
    designation: "",
    department: "",
    subjects: "",
    qualification: "",
    experienceYears: "",
    previousInstitution: "",
    joiningDate: "",
    employmentType: "full_time",
    isHifzUstad: false,
});
