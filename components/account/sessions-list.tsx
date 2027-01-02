"use client";

import { LogOut, Monitor, RotateCw, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDestructiveAction } from "@/components/shared/confirm-destructive-action";
import { FormAlert } from "@/components/shared/form-alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRevokeSessions, useSessions } from "@/hooks/account/use-sessions";
import { getErrorMessage } from "@/lib/api-messages";
import type { Session } from "@/types";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

const formatDate = (value: string) => dateFormat.format(new Date(value));

const isMobile = (device: string) => /android|iphone|ipad|mobile/i.test(device);

export function SessionsList() {
  const sessions = useSessions();
  const revoke = useRevokeSessions();

  async function signOut(ids: string[], message: string) {
    try {
      await revoke.mutateAsync(ids);
      toast.success(message);
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }

  const others = sessions.data?.filter((session) => !session.current) ?? [];

  return (
    <section className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Sessions</h1>
          <p className="text-muted-foreground">Devices signed in to your account. Sign out of the ones you don&apos;t recognize.</p>
        </div>
        {others.length > 1 && (
          <ConfirmDestructiveAction
            label="Sign out of other devices"
            title="Sign out of every other device?"
            description={`${others.length} devices will need to sign in again. This device stays signed in.`}
            icon={LogOut}
            onConfirm={() => signOut(others.map((session) => session.sessionId), "Signed out of the other devices.")}
          />
        )}
      </header>

      {sessions.isPending ? (
        <SessionsSkeleton />
      ) : sessions.error ? (
        <div className="flex flex-col items-start gap-4">
          <FormAlert message={getErrorMessage(sessions.error)} />
          <Button variant="outline" onClick={() => sessions.refetch()} disabled={sessions.isFetching}>
            <RotateCw aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {sessions.data.map((session) => (
            <SessionItem
              key={session.sessionId}
              session={session}
              onSignOut={() => signOut([session.sessionId], "Device signed out.")}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function SessionItem({ session, onSignOut }: { session: Session; onSignOut: () => Promise<void> }) {
  const Icon = isMobile(session.device) ? Smartphone : Monitor;

  return (
    <li className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-link">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate font-medium">{session.device}</span>
          {session.current && <Badge variant="secondary">This device</Badge>}
        </div>
        <span className="text-sm text-muted-foreground">
          <span className="font-mono text-xs">{session.ip}</span> · Signed in {formatDate(session.createdAt)}
        </span>
      </div>
      {!session.current && (
        <ConfirmDestructiveAction
          label="Sign out"
          title={`Sign out of ${session.device}?`}
          description="That device will need to sign in again."
          icon={LogOut}
          size="sm"
          onConfirm={onSignOut}
        />
      )}
    </li>
  );
}

function SessionsSkeleton() {
  return (
    <output className="flex flex-col gap-3" aria-live="polite">
      <span className="sr-only">Loading your sessions…</span>
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="flex items-center gap-4 rounded-xl border p-4">
          <Skeleton className="size-10 rounded-lg" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-64 max-w-full" />
          </div>
        </div>
      ))}
    </output>
  );
}
