export type PasswordRule = {
  id: string;
  label: string;
  test: (password: string) => boolean;
};

export const passwordRules: PasswordRule[] = [
  { id: "min-length", label: "At least 8 characters", test: (password) => password.length >= 8 },
  { id: "max-length", label: "At most 255 characters", test: (password) => password.length <= 255 },
];
