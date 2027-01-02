import { Info } from "lucide-react";
import { AsideCard } from "@/components/settings/section-aside";

/** Regra de acesso dos links (LinkAccessPolicy da API), repetida nas telas de administração. */
export function AccessExplainer() {
  return (
    <AsideCard icon={Info} title="Who sees a link">
      <p>An active link shows up in the hub for anyone who:</p>
      <ul className="flex list-disc flex-col gap-1.5 pl-4">
        <li>has one of the link&apos;s roles, or</li>
        <li>has one of the link&apos;s permissions.</li>
      </ul>
      <p>Admins see every active link. A link with no roles and no permissions is for admins only.</p>
    </AsideCard>
  );
}
