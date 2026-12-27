"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/shared/status-page";
import { Button } from "@/components/ui/button";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage title="Something went wrong" description="An unexpected error happened. Please try again.">
      <Button onClick={() => retry()}>Try again</Button>
    </StatusPage>
  );
}
