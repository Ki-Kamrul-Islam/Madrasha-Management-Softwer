import { z } from "zod";

// zod-এর message গুলো i18n key; FormField সেগুলো অনুবাদ করে দেখায়।
const PHONE = /^[0-9+\-\s]{6,20}$/;

export const requiredText = (min = 2) =>
    z.string().trim().min(min, "validation.required");
export const optionalText = z.string().trim();
export const requiredPhone = z
    .string()
    .trim()
    .min(1, "validation.required")
    .regex(PHONE, "validation.phone");
export const optionalPhone = z
    .string()
    .trim()
    .refine((v) => v === "" || PHONE.test(v), "validation.phone");
export const pastDate = z
    .string()
    .min(1, "validation.required")
    .refine((v) => {
        const d = new Date(v);
        return !Number.isNaN(d.getTime()) && d <= new Date();
    }, "validation.pastDate");
export const enumOf = (values) =>
    z.enum(values, { errorMap: () => ({ message: "validation.required" }) });
