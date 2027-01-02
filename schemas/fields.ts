import { z } from "zod";
import { hasLineBreak, meetsPasswordPolicy } from "@/data/password-rules";
import { containsEmoji } from "@/lib/emoji";

export const NO_EMOJI = "Emoji are not allowed.";
export const noEmoji = (value: string) => !containsEmoji(value);

/**
 * Regras de cada campo, reaproveitadas pelos formulários em schemas/auth.ts.
 * Espelham os RequestValidator da API (SignUp, SignIn, ResetPassword...): o front recusa antes o que a API recusaria.
 */
export const nameSchema = z
  .string()
  .refine(noEmoji, NO_EMOJI)
  .trim()
  .min(3, "Name must have at least 3 characters.")
  .max(100, "Name must have at most 100 characters.");

export const emailSchema = z
  .string()
  .refine(noEmoji, NO_EMOJI)
  .trim()
  .min(1, "Enter your email address.")
  .max(255, "Email must have at most 255 characters.")
  .pipe(z.email("Enter a valid email address."));

/** Senha nova (cadastro e redefinição): precisa cumprir todos os requisitos exibidos no formulário. */
export const passwordSchema = z
  .string()
  .refine(noEmoji, NO_EMOJI)
  .refine((password) => !hasLineBreak(password), { message: "Password can't contain line breaks." })
  .refine((password) => meetsPasswordPolicy(password), { message: "Password doesn't meet all the requirements." });

export const otpSchema = z.string().regex(/^\d{6}$/, "Enter the 6-digit code.");

export const recoveryCodeSchema = z
  .string()
  .refine(noEmoji, NO_EMOJI)
  .trim()
  .min(1, "Enter one of your recovery codes.")
  .max(32, "This recovery code is too long.");

/** Senha de login: mesmos limites do SignInRequestValidator da API. */
export const signInPasswordSchema = z
  .string()
  .refine(noEmoji, NO_EMOJI)
  .min(1, "Enter your password.")
  .min(8, "Password must have at least 8 characters.")
  .max(255, "Password must have at most 255 characters.");
