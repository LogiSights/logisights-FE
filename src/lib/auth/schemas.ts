import { z } from "zod";
import { CITIES } from "@/lib/labels";
import { toKenyanPhone } from "@/lib/phone";

export const MIN_PASSWORD_LENGTH = 8;

const newPassword = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(1, "Full name is required"),
    email: z.string().email("Enter a valid email address"),
    phone: z
      .string()
      .refine((value) => toKenyanPhone(value) !== null, "Enter a Kenyan mobile number, like 0712 345 678"),
    password: newPassword,
    confirmPassword: z.string().min(1, "Confirm your password"),
    role: z.enum(["SENDER", "DRIVER", "PICKUP"]),
    baseCity: z.enum(CITIES).nullish(),
  })
  .refine((data) => data.role !== "DRIVER" || data.baseCity, {
    message: "Choose the city you will collect parcels in",
    path: ["baseCity"],
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({ password: newPassword, confirmPassword: z.string().min(1, "Confirm your password") })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
