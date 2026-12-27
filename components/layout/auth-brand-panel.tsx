import { KeyRound, LayoutGrid, MonitorSmartphone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { appConfig } from "@/config/app";

const highlights = [
  { icon: KeyRound, title: "Two-factor on every account", text: "An authenticator code protects each sign in." },
  { icon: MonitorSmartphone, title: "Sessions under your control", text: "See your devices and sign out of any of them." },
  { icon: LayoutGrid, title: "Only what you can access", text: "Your links follow your role and permissions." },
];

export function AuthBrandPanel() {
  return (
    <aside className="relative hidden flex-col justify-between overflow-hidden border-r bg-card p-10 lg:flex xl:p-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-primary/10 blur-3xl"
      />
      <Logo className="relative" />
      <div className="relative flex max-w-md flex-col gap-8">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-primary">Secure access</p>
          <h2 className="text-3xl leading-tight font-semibold tracking-tight text-balance xl:text-4xl">
            Every link you need, behind one secure sign in.
          </h2>
          <p className="text-muted-foreground">
            One account for every tool you use, with access managed by role and permission.
          </p>
        </div>
        <ul className="flex flex-col gap-5">
          {highlights.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-medium">{title}</span>
                <span className="text-sm text-muted-foreground">{text}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="relative text-sm text-muted-foreground">{appConfig.name}</p>
    </aside>
  );
}
