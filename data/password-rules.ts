import { containsEmoji } from "@/lib/emoji";

export type PasswordRule = {
  id: string;
  label: string;
  test: (password: string) => boolean;
};

const encoder = new TextEncoder();

/** Limite do front para senhas novas, menor que o da API (72 bytes). */
export const MAX_PASSWORD_LENGTH = 32;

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
  // O front trava em 32 caracteres (a API aceita até 72); os 72 bytes da API continuam valendo por
  // baixo, porque alguns alfabetos ocupam 3 bytes por caractere
  {
    id: "max-length",
    label: `At most ${MAX_PASSWORD_LENGTH} characters`,
    test: (password) => characterCount(password) <= MAX_PASSWORD_LENGTH && encoder.encode(password).length <= 72,
  },
];

export function hasLineBreak(password: string): boolean {
  return LINE_BREAKS.test(password);
}

/** Inclui as travas fora da lista visível: sem emoji e sem quebra de linha. */
export function meetsPasswordPolicy(password: string): boolean {
  return !containsEmoji(password) && !hasLineBreak(password) && passwordRules.every((rule) => rule.test(password));
}

export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

/**
 * Só indicativo, para a barra de força: 0 vazio, 1 fraca (fora da política), 2 a 4 conforme o tamanho.
 * Muitos caracteres repetidos baixam um nível.
 */
export function passwordStrength(password: string): PasswordStrength {
  if (!password) return 0;
  if (!meetsPasswordPolicy(password)) return 1;
  const length = characterCount(password);
  let level = length >= 16 ? 4 : length >= 12 ? 3 : 2;
  if (new Set(password).size < length / 2) level -= 1;
  return Math.max(level, 2) as PasswordStrength;
}
