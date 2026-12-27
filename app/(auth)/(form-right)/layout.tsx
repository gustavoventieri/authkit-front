import { AuthShell } from "@/components/layout/auth-shell";

export default function FormRightLayout({ children }: LayoutProps<"/">) {
  return <AuthShell>{children}</AuthShell>;
}
