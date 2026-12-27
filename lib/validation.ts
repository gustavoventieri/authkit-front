import { z } from "zod";
import { hasLineBreak, meetsPasswordPolicy } from "@/data/password-rules";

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

/** Senha nova (cadastro e redefinição): precisa cumprir todos os requisitos exibidos no formulário. */
export const passwordSchema = z
  .string()
  .refine((password) => !hasLineBreak(password), { message: "Password can't contain line breaks." })
  .refine((password) => meetsPasswordPolicy(password), { message: "Password doesn't meet all the requirements." });

export const otpSchema = z.string().regex(/^\d{6}$/, "Enter the 6-digit code.");

export const recoveryCodeSchema = z
  .string()
  .trim()
  .min(1, "Enter one of your recovery codes.")
  .max(32, "This recovery code is too long.");
