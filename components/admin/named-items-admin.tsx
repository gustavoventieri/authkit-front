"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";
import { Lock, Pencil, Plus, RotateCw, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ListToolbar, useClientList } from "@/components/admin/list-controls";
import { SectionWithAside } from "@/components/settings/section-aside";
import { SectionHeader } from "@/components/settings/section-placeholder";
import { ConfirmDestructiveAction } from "@/components/shared/confirm-destructive-action";
import { FormAlert } from "@/components/shared/form-alert";
import { SubmitButton } from "@/components/shared/submit-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api-messages";

type NamedItem = { id: number; name: string; system?: boolean };

type NameSchema = z.ZodType<string, string>;

export type NamedItemsAdminProps = {
  title: string;
  description: string;
  /** Singular, minúsculo: "role", "permission". */
  noun: string;
  icon: LucideIcon;
  nameSchema: NameSchema;
  /** Exemplo e formato do nome, mostrado abaixo do campo. */
  nameHint: string;
  placeholder: string;
  deleteDescription: (item: NamedItem) => string;
  aside: ReactNode;
  query: UseQueryResult<NamedItem[]>;
  create: UseMutationResult<unknown, Error, string>;
  rename: UseMutationResult<unknown, Error, { id: number; name: string }>;
  remove: UseMutationResult<unknown, Error, number>;
};

/** null = fechado; sem item = criando; com item = renomeando. */
type DialogState = { item: NamedItem | null } | null;

/** Lista de itens com nome (papéis, permissões): criar, renomear e excluir. */
export function NamedItemsAdmin(props: NamedItemsAdminProps) {
  const { title, description, noun, icon: Icon, query, remove, deleteDescription, aside } = props;
  const [dialog, setDialog] = useState<DialogState>(null);
  const list = useClientList(query.data, (item) => item.name);

  async function onDelete(item: NamedItem) {
    try {
      await remove.mutateAsync(item.id);
      toast.success(`${capitalize(noun)} ${item.name} deleted.`);
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }

  return (
    <SectionWithAside aside={aside}>
      <section className="flex flex-col gap-4 sm:gap-6">
        <SectionHeader title={title} description={description}>
          <Button onClick={() => setDialog({ item: null })} className="hidden sm:inline-flex">
            <Plus aria-hidden="true" />
            New {noun}
          </Button>
        </SectionHeader>

        <ListToolbar
          search={list.search}
          onSearchChange={list.setSearch}
          searchLabel={`Search ${noun}s`}
          searchPlaceholder={`Search ${noun}s`}
          pager={list.pager}
          action={
            <Button onClick={() => setDialog({ item: null })} aria-label={`New ${noun}`}>
              <Plus aria-hidden="true" />
              New
            </Button>
          }
        />

        {query.isPending ? (
          <ListSkeleton />
        ) : query.error ? (
          <LoadError error={query.error} onRetry={() => query.refetch()} retrying={query.isFetching} />
        ) : list.total === 0 ? (
          <EmptyList>{list.hasQuery ? `No ${noun} matches “${list.search.trim()}”.` : `No ${noun}s yet.`}</EmptyList>
        ) : (
          <ul className="flex flex-col gap-2">
            {list.pageItems.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-3 rounded-xl border bg-card px-4 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-link">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span className="truncate font-mono text-sm font-medium">{item.name}</span>
                  {item.system && (
                    <Badge variant="outline" className="shrink-0 gap-1">
                      <Lock aria-hidden="true" />
                      Built-in
                    </Badge>
                  )}
                </div>
                {!item.system && (
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Rename ${item.name}`}
                      title="Rename"
                      onClick={() => setDialog({ item })}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                    <ConfirmDestructiveAction
                      label={`Delete ${item.name}`}
                      title={`Delete ${item.name}?`}
                      description={deleteDescription(item)}
                      confirmLabel="Delete"
                      iconOnly
                      onConfirm={() => onDelete(item)}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <NameDialog {...props} state={dialog} onClose={() => setDialog(null)} />
    </SectionWithAside>
  );
}

export function EmptyList({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">{children}</p>;
}

function NameDialog(props: NamedItemsAdminProps & { state: DialogState; onClose: () => void }) {
  const { state, onClose, create, rename } = props;
  const pending = create.isPending || rename.isPending;

  return (
    <Dialog open={state !== null} onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent>
        {state && (
          // key: criar e cada item renomeado começam do zero
          <NameForm key={state.item?.id ?? "new"} {...props} item={state.item} onDone={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function NameForm({
  noun,
  nameSchema,
  nameHint,
  placeholder,
  create,
  rename,
  item,
  onDone,
}: NamedItemsAdminProps & { item: NamedItem | null; onDone: () => void }) {
  const form = useForm<{ name: string }, unknown, { name: string }>({
    resolver: zodResolver(z.object({ name: nameSchema })),
    defaultValues: { name: item?.name ?? "" },
  });
  const mutation = item ? rename : create;
  const error = form.formState.errors.name;
  const apiError = mutation.error && !error ? getErrorMessage(mutation.error) : null;

  function onSubmit({ name }: { name: string }) {
    if (!item) {
      create.mutate(name, {
        onSuccess: () => {
          toast.success(`${capitalize(noun)} ${name} created.`);
          onDone();
        },
      });
      return;
    }
    if (name === item.name) return onDone();
    rename.mutate(
      { id: item.id, name },
      {
        onSuccess: () => {
          toast.success(`${capitalize(noun)} renamed to ${name}.`);
          onDone();
        },
      },
    );
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-col gap-4">
      <DialogHeader>
        <DialogTitle>{item ? `Rename ${item.name}` : `New ${noun}`}</DialogTitle>
        <DialogDescription>
          {item
            ? `Everyone and every link using this ${noun} keeps it under the new name.`
            : `Once created, you can use it in Users and Links.`}
        </DialogDescription>
      </DialogHeader>
      <DialogBody>
      <FormAlert message={apiError} />
      <Field data-invalid={!!error}>
        <FieldLabel htmlFor="item-name">Name</FieldLabel>
        <Input
          id="item-name"
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          className="font-mono"
          aria-invalid={!!error}
          {...form.register("name")}
        />
        <FieldDescription>{nameHint}</FieldDescription>
        <FieldError errors={[error]} />
      </Field>
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone} disabled={mutation.isPending}>
          Cancel
        </Button>
        <SubmitButton pending={mutation.isPending} className="w-full sm:w-auto">
          {item ? "Save" : `Create ${noun}`}
        </SubmitButton>
      </DialogFooter>
    </form>
  );
}

export function LoadError({ error, onRetry, retrying }: { error: unknown; onRetry: () => void; retrying: boolean }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <FormAlert message={getErrorMessage(error)} />
      <Button variant="outline" onClick={onRetry} disabled={retrying}>
        <RotateCw aria-hidden="true" />
        Try again
      </Button>
    </div>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <output className="flex flex-col gap-2" aria-live="polite">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-3 rounded-xl border px-4 py-3">
          <Skeleton className="size-9 rounded-lg" />
          <Skeleton className="h-4 w-40" />
        </div>
      ))}
    </output>
  );
}

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
