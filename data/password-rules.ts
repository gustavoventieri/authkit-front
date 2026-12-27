import { containsEmoji } from "@/lib/emoji";

export type PasswordRule = {
  id: string;
  label: string;
  test: (password: string) => boolean;
};

const encoder = new TextEncoder();

/** Caracteres Unicode, não unidades UTF-16: um emoji conta como 1, como o "." do regex Java da API. */
const characterCount = (password: string) => [...password].length;

/** Quebras de linha que o "." do regex da API não aceita: com elas a senha é sempre recusada. */
const LINE_BREAKS = /[\n\r\u0085\u2028\u2029]/;

/**
 * Espelha a PasswordPolicy da API, que é a referência:
 * ^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$, no máximo 72 bytes em UTF-8 (limite do BCrypt)
 * e sem emoji (@NoEmoji).
 */
export const passwordRules: PasswordRule[] = [
  { id: "min-length", label: "At least 8 characters", test: (password) => characterCount(password) >= 8 },
  { id: "uppercase", label: "One uppercase letter", test: (password) => /[A-Z]/.test(password) },
  { id: "lowercase", label: "One lowercase letter", test: (password) => /[a-z]/.test(password) },
  { id: "number", label: "One number", test: (password) => /[0-9]/.test(password) },
  { id: "special", label: "One special character", test: (password) => /[^A-Za-z0-9]/u.test(password) },
  { id: "no-emoji", label: "No emoji", test: (password) => !containsEmoji(password) },
  // 72 bytes já garante no máximo 72 caracteres: acento e emoji ocupam mais de 1 byte
  {
    id: "max-length",
    label: "Up to 72 characters (accents and emoji count as more)",
    test: (password) => encoder.encode(password).length <= 72,
  },
];

export function hasLineBreak(password: string): boolean {
  return LINE_BREAKS.test(password);
}

export function meetsPasswordPolicy(password: string): boolean {
  return !hasLineBreak(password) && passwordRules.every((rule) => rule.test(password));
}
