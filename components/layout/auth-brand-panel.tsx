import { LayoutGrid, ShieldCheck, Users } from "lucide-react";

const highlights = [
  { icon: LayoutGrid, title: "Everything in one place", text: "Reach every platform you work with from a single page." },
  { icon: Users, title: "Made for your team", text: "Each person sees the tools that matter to their work." },
  { icon: ShieldCheck, title: "Safe by default", text: "Your account stays protected, so you can focus on what matters." },
];

export function AuthBrandPanel({ className }: { className?: string }) {
  return (
    <aside className={className}>
      {/* Estica até a altura do card (topo e base alinhados), com limite para cards muito altos */}
      <div className="my-auto flex h-full max-h-[30rem] max-w-md flex-col justify-between gap-8">
        <div className="flex flex-col gap-3">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight text-balance xl:text-4xl">
            All your platforms, one place to start.
          </h2>
          <p className="text-muted-foreground">
            Sign in once and get straight to the tools your company relies on every day.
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
    </aside>
  );
}
