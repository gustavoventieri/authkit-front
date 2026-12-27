import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

export function AuthCardSkeleton() {
  return (
    <Card className="w-full lg:h-full">
      <CardContent>
        <output className="flex justify-center py-12" aria-live="polite">
          <Spinner className="size-6 text-primary" />
          <span className="sr-only">Loading…</span>
        </output>
      </CardContent>
    </Card>
  );
}
