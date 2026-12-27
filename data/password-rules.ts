export type PasswordRule = {
  id: string;
  label: string;
  test: (password: string) => boolean;
};

/** Caracteres Unicode, não unidades UTF-16: um emoji conta como 1, como o "." do regex Java da API. */
const characterCount = (password: string) => [...password].length;

/** Quebras de linha que o "." do regex da API não aceita: com elas a senha é sempre recusada. */
const LINE_BREAKS = /[\n\r\u0085\u2028\u2029]/;

/**
 * Espelha o PasswordPolicy.REGEX da API, que é a referência:
 * ^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,255}$
 */
export const passwordRules: PasswordRule[] = [
  { id: "min-length", label: "At least 8 characters", test: (password) => characterCount(password) >= 8 },
  { id: "uppercase", label: "One uppercase letter", test: (password) => /[A-Z]/.test(password) },
  { id: "lowercase", label: "One lowercase letter", test: (password) => /[a-z]/.test(password) },
  { id: "number", label: "One number", test: (password) => /[0-9]/.test(password) },
  { id: "special", label: "One special character", test: (password) => /[^A-Za-z0-9]/u.test(password) },
  { id: "max-length", label: "At most 255 characters", test: (password) => characterCount(password) <= 255 },
];

export function hasLineBreak(password: string): boolean {
  return LINE_BREAKS.test(password);
}

export function meetsPasswordPolicy(password: string): boolean {
  return !hasLineBreak(password) && passwordRules.every((rule) => rule.test(password));
}
