import { z } from "zod";
import { emailSchema, NO_EMOJI, nameSchema, noEmoji } from "@/schemas/fields";

/**
 * Espelham os RequestValidator e os domínios da API (RoleDomain, PermissionDomain, LinkDomain,
 * AdminMfaResetRequestValidator): o front recusa antes o que a API recusaria.
 */

/** A API guarda em maiúsculas: "sales team" vira SALES_TEAM ao digitar. */
export const roleNameSchema = z
  .string()
  .refine(noEmoji, NO_EMOJI)
  .trim()
  .transform((value) => value.toUpperCase())
  .pipe(
    z
      .string()
      .min(1, "Enter a name.")
      .regex(/^[A-Z][A-Z0-9_]{1,49}$/, "Use 2 to 50 letters, digits or _, starting with a letter."),
  );

/** A API guarda em minúsculas, ex.: reports.view */
export const permissionNameSchema = z
  .string()
  .refine(noEmoji, NO_EMOJI)
  .trim()
  .transform((value) => value.toLowerCase())
  .pipe(
    z
      .string()
      .min(1, "Enter a name.")
      .regex(/^[a-z][a-z0-9._-]{1,99}$/, "Use 2 to 100 letters, digits, '.', '_' or '-', starting with a letter."),
  );

export const nameFormSchema = (field: typeof roleNameSchema | typeof permissionNameSchema) => z.object({ name: field });

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && url.host !== "";
  } catch {
    return false;
  }
};

export const linkSchema = z.object({
  name: z
    .string()
    .refine(noEmoji, NO_EMOJI)
    .trim()
    .min(1, "Enter a name.")
    .max(100, "Name must have at most 100 characters."),
  url: z
    .string()
    .refine(noEmoji, NO_EMOJI)
    .trim()
    .min(1, "Enter the address.")
    .max(2048, "Address must have at most 2048 characters.")
    .refine(isHttpUrl, "Use a full address starting with http:// or https://."),
  description: z
    .string()
    .refine(noEmoji, NO_EMOJI)
    .trim()
    .max(500, "Description must have at most 500 characters."),
  // Mesmo formato do LinkDomain da API: uma palavra (letras, números ou hífen), até 24 caracteres
  tag: z
    .string()
    .trim()
    .max(24, "Use at most 24 characters.")
    .regex(/^[\p{L}\p{N}-]*$/u, "Use a single word: letters, numbers or hyphens."),
  active: z.boolean(),
  roles: z.array(z.string()),
  permissions: z.array(z.string()),
});

export type LinkFormValues = z.infer<typeof linkSchema>;

export const mfaResetSchema = z.object({
  reason: z
    .string()
    .refine(noEmoji, NO_EMOJI)
    .trim()
    .min(10, "Explain in at least 10 characters.")
    .max(500, "Reason must have at most 500 characters."),
});

/** Conta nova criada pelo admin (CreateUserRequestValidator): a senha é gerada pela API. */
export const createUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  role: z.string().min(1, "Choose a role."),
});

export type CreateUserValues = z.infer<typeof createUserSchema>;
