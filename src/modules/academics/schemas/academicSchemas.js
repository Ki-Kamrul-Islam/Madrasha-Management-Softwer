import { z } from "zod";
import { CLASS_GROUPS } from "../../../constants/academic.js";
import { isValidDateStr } from "../../../utils/date.js";
import {
    enumOf,
    optionalText,
    requiredText,
} from "../../../utils/validators.js";

const dateField = z
    .string()
    .min(1, "validation.required")
    .refine(isValidDateStr, "validation.invalidDate");

export const classSchema = z.object({
    name: requiredText(1),
    nameBn: optionalText,
    group: enumOf(CLASS_GROUPS),
});

export const sectionSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "validation.required")
        .max(20, "validation.required"),
    capacity: z
        .string()
        .trim()
        .regex(/^[1-9]\d{0,2}$/, "validation.capacity"),
    room: optionalText,
    classTeacherRef: optionalText,
});

export const sessionSchema = z
    .object({ name: requiredText(2), startDate: dateField, endDate: dateField })
    .refine(
        (d) =>
            !isValidDateStr(d.startDate) ||
            !isValidDateStr(d.endDate) ||
            d.endDate > d.startDate,
        { path: ["endDate"], message: "validation.endAfterStart" },
    );
