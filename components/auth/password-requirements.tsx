import { Check, Circle } from "lucide-react";
import { passwordRules } from "@/data/password-rules";
import { cn } from "@/lib/utils";

export function PasswordRequirements({ id, password }: { id: string; password: string }) {
  return (
    <ul id={id} className="grid gap-y-1 text-sm sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-[repeat(4,auto)] sm:gap-x-4" aria-label="Password requirements">
      {passwordRules.map((rule) => {
        // Campo vazio: tudo neutro (senão "No emoji" e "At most 72" já nasceriam cumpridos)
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
  );
}
