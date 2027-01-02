import { z } from "zod";
import { passwordSchema } from "@/schemas/fields";
import { containsEmoji } from "@/lib/emoji";

/** Formulários da conta (Settings), com o tipo dos valores logo abaixo. */

export const changePasswordSchema = z
  .object({
    // Só o limite do login: a senha atual pode ser anterior à política de hoje
    currentPassword: z
      .string()
      .min(1, "Enter your current password.")
      .max(255, "Password must have at most 255 characters.")
      .refine((value) => !containsEmoji(value), "Emoji are not allowed."),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ["newPassword"],
    message: "Choose a password different from the current one.",
  });
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
