import { z } from "zod";

// Mesmas regras da API (SignUp/SignIn/ResetPassword RequestValidator)
export const nameSchema = z
  .string()
  .trim()
  .min(3, "Name must have at least 3 characters.")
  .max(100, "Name must have at most 100 characters.");

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .max(255, "Email must have at most 255 characters.")
  .pipe(z.email("Enter a valid email address."));

export const passwordSchema = z
  .string()
  .min(8, "Password must have at least 8 characters.")
  .max(255, "Password must have at most 255 characters.");

export const otpSchema = z.string().regex(/^\d{6}$/, "Enter the 6-digit code.");

export const recoveryCodeSchema = z
  .string()
  .trim()
  .min(1, "Enter one of your recovery codes.")
  .max(32, "This recovery code is too long.");
