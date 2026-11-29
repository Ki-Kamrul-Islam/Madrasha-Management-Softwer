import { z } from "zod";
import {
    PASSWORD_MIN_LENGTH,
    USERNAME_PATTERN,
} from "../../constants/authRules.js";

// message গুলো i18n key; FormField সেগুলো অনুবাদ করে দেখায়।
export const loginSchema = z.object({
    username: z.string().trim().min(1, "validation.required"),
    password: z.string().min(1, "validation.required"),
});

export const setupSchema = z
    .object({
        fullName: z.string().trim().min(2, "validation.required"),
        username: z
            .string()
            .trim()
            .regex(USERNAME_PATTERN, "validation.usernameFormat"),
        password: z.string().min(PASSWORD_MIN_LENGTH, "validation.minPassword"),
        confirmPassword: z.string(),
    })
    .refine((d) => d.password === d.confirmPassword, {
        path: ["confirmPassword"],
        message: "validation.passwordMatch",
    });
