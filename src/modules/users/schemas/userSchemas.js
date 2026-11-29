import { z } from "zod";
import {
    PASSWORD_MIN_LENGTH,
    USERNAME_PATTERN,
} from "../../../constants/authRules.js";
import { ROLE_IDS } from "../../../constants/roles.js";

const profile = {
    fullName: z.string().trim().min(2, "validation.required"),
    role: z.enum(ROLE_IDS, {
        errorMap: () => ({ message: "validation.required" }),
    }),
    email: z.string().trim().email("validation.email").or(z.literal("")),
    phone: z.string().trim(),
};

export const userEditSchema = z.object(profile);

export const userCreateSchema = z.object({
    ...profile,
    username: z
        .string()
        .trim()
        .regex(USERNAME_PATTERN, "validation.usernameFormat"),
    password: z.string().min(PASSWORD_MIN_LENGTH, "validation.minPassword"),
});

export const resetPasswordSchema = z.object({
    password: z.string().min(PASSWORD_MIN_LENGTH, "validation.minPassword"),
});
