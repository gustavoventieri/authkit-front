import { Check, Circle } from "lucide-react";
import { passwordRules, passwordStrength } from "@/data/password-rules";
import { cn } from "@/lib/utils";

const STRENGTH = [
  null,
  { label: "Weak", color: "bg-destructive" },
  { label: "Fair", color: "bg-warning" },
  { label: "Good", color: "bg-success" },
  { label: "Strong", color: "bg-success" },
] as const;

function StrengthMeter({ password }: { password: string }) {
  const level = passwordStrength(password);
  const current = STRENGTH[level];

  return (
    <div className="mt-1 flex flex-col gap-1" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn("h-1.5 rounded-full transition-colors", current && segment <= level ? current.color : "bg-muted")}
          />
        ))}
      </div>
      {/* Linha sempre reservada: o texto aparece sem empurrar os requisitos */}
      <p className="h-4 text-xs">
        {current ? (
          <>
            <span className="text-muted-foreground">Strength: </span>
            <span className="font-medium text-foreground">{current.label}</span>
          </>
        ) : (
          <span className="sr-only">Password strength not rated yet</span>
        )}
      </p>
    </div>
  );
}

export function PasswordRequirements({ id, password }: { id: string; password: string }) {
  return (
    <>
      <StrengthMeter password={password} />
      <ul id={id} className="grid gap-y-1 text-sm sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-[repeat(3,auto)] sm:gap-x-4" aria-label="Password requirements">
      {passwordRules.map((rule) => {
        // Campo vazio: tudo neutro (senão o limite de tamanho já nasceria cumprido)
        const met = password.length > 0 && rule.test(password);
        return (
          <li key={rule.id} className={cn("flex items-center gap-2", met ? "text-success" : "text-muted-foreground")}>
            {met ? <Check className="size-4" aria-hidden="true" /> : <Circle className="size-4" aria-hidden="true" />}
            <span>
              {rule.label}
              <span className="sr-only">{met ? " (met)" : " (not met)"}</span>
            </span>
          </li>
        );
      })}
    </ul>
    </>
  );
}
