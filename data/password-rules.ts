export type PasswordRule = {
  id: string;
  label: string;
  test: (password: string) => boolean;
};

// Mesmas regras da API (cadastro e redefinição de senha)
export const passwordRules: PasswordRule[] = [
  { id: "min-length", label: "At least 8 characters", test: (password) => password.length >= 8 },
  { id: "uppercase", label: "One uppercase letter", test: (password) => /[A-Z]/.test(password) },
  { id: "lowercase", label: "One lowercase letter", test: (password) => /[a-z]/.test(password) },
  { id: "number", label: "One number", test: (password) => /\d/.test(password) },
  { id: "special", label: "One special character", test: (password) => /[^A-Za-z0-9]/.test(password) },
  { id: "max-length", label: "At most 255 characters", test: (password) => password.length <= 255 },
];
