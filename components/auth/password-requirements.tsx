import { Check, Circle } from "lucide-react";
import { passwordRules } from "@/data/password-rules";
import { cn } from "@/lib/utils";

export function PasswordRequirements({ id, password }: { id: string; password: string }) {
  return (
    <ul id={id} className="flex flex-col gap-1 text-sm" aria-label="Password requirements">
      {passwordRules.map((rule) => {
        const met = rule.test(password);
        return (
          <li key={rule.id} className={cn("flex items-center gap-2", met ? "text-foreground" : "text-muted-foreground")}>
            {met ? <Check className="size-4 text-link" aria-hidden="true" /> : <Circle className="size-4" aria-hidden="true" />}
            <span>
              {rule.label}
              <span className="sr-only">{met ? " (met)" : " (not met)"}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
