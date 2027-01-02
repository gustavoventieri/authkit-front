import { z } from "zod";
import {
  emailSchema,
  nameSchema,
  otpSchema,
  passwordSchema,
  recoveryCodeSchema,
  signInPasswordSchema,
} from "@/schemas/fields";

/** Um schema por formulário de autenticação, com o tipo dos valores logo abaixo. */

const PASSWORDS_DONT_MATCH = { path: ["confirmPassword"], message: "Passwords don't match." };

export const signInSchema = z.object({
  email: emailSchema,
  password: signInPasswordSchema,
});
export type SignInValues = z.infer<typeof signInSchema>;

export const signUpSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, PASSWORDS_DONT_MATCH);
export type SignUpValues = z.infer<typeof signUpSchema>;

/** Código de 6 dígitos: verificação de e-mail, MFA e redefinição de senha. */
export const codeSchema = z.object({ code: otpSchema });
export type CodeValues = z.infer<typeof codeSchema>;

export const recoveryCodeFormSchema = z.object({ recoveryCode: recoveryCodeSchema });
export type RecoveryCodeValues = z.infer<typeof recoveryCodeFormSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, PASSWORDS_DONT_MATCH);
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
