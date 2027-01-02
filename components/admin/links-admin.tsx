"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, KeyRound, LayoutGrid, Pencil, Plus, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { AccessExplainer } from "@/components/admin/access-explainer";
import { ListToolbar, useClientList } from "@/components/admin/list-controls";
import { EmptyList, ListSkeleton, LoadError } from "@/components/admin/named-items-admin";
import { AsideCard, SectionWithAside } from "@/components/settings/section-aside";
import { SectionHeader } from "@/components/settings/section-placeholder";
import { ConfirmDestructiveAction } from "@/components/shared/confirm-destructive-action";
import { FormAlert } from "@/components/shared/form-alert";
import { SubmitButton } from "@/components/shared/submit-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { roles as builtInRoles } from "@/config/app";
import { useAdminLinks, useDeleteLink, usePermissions, useRoles, useSaveLink } from "@/hooks/admin/use-admin";
import { getErrorMessage } from "@/lib/api-messages";
import { initials, safeUrl } from "@/lib/links";
import { cn } from "@/lib/utils";
import { linkSchema, type LinkFormValues } from "@/schemas/admin";
import type { AdminLink } from "@/types";

/** null = fechado; "new" = criando; um link = editando. */
type Editing = AdminLink | "new" | null;

export function LinksAdmin() {
  const links = useAdminLinks();
  const remove = useDeleteLink();
  const [editing, setEditing] = useState<Editing>(null);
  const list = useClientList(links.data, (link) =>
    [link.name, link.url, link.description ?? "", ...link.roles, ...link.permissions].join(" "),
  );

  async function onDelete(link: AdminLink) {
    try {
      await remove.mutateAsync(link.id);
      toast.success(`${link.name} deleted.`);
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }

  return (
    <SectionWithAside
      aside={
        <>
          <AccessExplainer />
          <AsideCard icon={LayoutGrid} title="Hide without deleting">
            <p>Turn a link off to take it out of the hub for everyone. Turn it back on anytime.</p>
          </AsideCard>
        </>
      }
    >
      <section className="flex flex-col gap-6">
        <SectionHeader title="Links" description="The platforms shown in the hub, and who can see each one.">
          <Button onClick={() => setEditing("new")}>
            <Plus aria-hidden="true" />
            New link
          </Button>
        </SectionHeader>

        <ListToolbar
          search={list.search}
          onSearchChange={list.setSearch}
          searchLabel="Search links"
          searchPlaceholder="Search by name, address, role or permission"
          pager={list.pager}
        />

        {links.isPending ? (
          <ListSkeleton />
        ) : links.error ? (
          <LoadError error={links.error} onRetry={() => links.refetch()} retrying={links.isFetching} />
        ) : list.total === 0 ? (
          <EmptyList>{list.hasQuery ? `No link matches “${list.search.trim()}”.` : "No links yet."}</EmptyList>
        ) : (
          <ul className="flex flex-col gap-2">
            {list.pageItems.map((link) => (
              <LinkRow key={link.id} link={link} onEdit={() => setEditing(link)} onDelete={() => onDelete(link)} />
            ))}
          </ul>
        )}
      </section>

      <LinkDialog editing={editing} onClose={() => setEditing(null)} />
    </SectionWithAside>
  );
}

function LinkRow({ link, onEdit, onDelete }: { link: AdminLink; onEdit: () => void; onDelete: () => Promise<void> }) {
  const url = safeUrl(link.url);
  const adminsOnly = link.roles.length === 0 && link.permissions.length === 0;

  return (
    <li className={cn("flex flex-wrap items-center gap-4 rounded-xl border bg-card p-4", !link.active && "opacity-70")}>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border bg-muted font-semibold text-muted-foreground">
        {initials(link.name)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium">{link.name}</span>
          {!link.active && (
            <Badge variant="outline" className="shrink-0">
              Off
            </Badge>
          )}
        </div>
        {url ? (
          <a
            href={url.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-fit max-w-full items-center gap-1 truncate text-sm text-muted-foreground hover:text-foreground"
          >
            <span className="truncate">{url.host}</span>
            <ExternalLink aria-hidden="true" className="size-3 shrink-0" />
          </a>
        ) : (
          <span className="text-sm text-muted-foreground">Invalid address</span>
        )}
        <div className="flex flex-wrap gap-1.5">
          {adminsOnly ? (
            <Badge variant="outline">Admins only</Badge>
          ) : (
            <>
              {link.roles.map((role) => (
                <Badge key={`r-${role}`} variant="secondary" className="gap-1 font-mono">
                  <ShieldCheck aria-hidden="true" />
                  {role}
                </Badge>
              ))}
              {link.permissions.map((permission) => (
                <Badge key={`p-${permission}`} variant="outline" className="gap-1 font-mono">
                  <KeyRound aria-hidden="true" />
                  {permission}
                </Badge>
              ))}
            </>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          Edit
        </Button>
        <ConfirmDestructiveAction
          label="Delete"
          title={`Delete ${link.name}?`}
          description="It disappears from the hub for everyone. To hide it for a while, turn it off instead."
          size="sm"
          onConfirm={onDelete}
        />
      </div>
    </li>
  );
}

function LinkDialog({ editing, onClose }: { editing: Editing; onClose: () => void }) {
  const save = useSaveLink();

  return (
    <Dialog open={editing !== null} onOpenChange={(open) => !open && !save.isPending && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        {editing !== null && (
          // key: criar e cada link editado começam do zero
          <LinkForm key={editing === "new" ? "new" : editing.id} link={editing === "new" ? null : editing} onDone={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function LinkForm({ link, onDone }: { link: AdminLink | null; onDone: () => void }) {
  const save = useSaveLink();
  const roles = useRoles();
  const permissions = usePermissions();
  const form = useForm<LinkFormValues>({
    resolver: zodResolver(linkSchema),
    defaultValues: {
      name: link?.name ?? "",
      url: link?.url ?? "",
      description: link?.description ?? "",
      active: link?.active ?? true,
      roles: link?.roles ?? [],
      permissions: link?.permissions ?? [],
    },
  });
  const { errors } = form.formState;
  const apiError = save.error ? getErrorMessage(save.error) : null;

  function onSubmit(values: LinkFormValues) {
    save.mutate(
      { id: link?.id, link: { ...values, description: values.description || null } },
      {
        onSuccess: () => {
          toast.success(link ? `${values.name} saved.` : `${values.name} added to the hub.`);
          onDone();
        },
      },
    );
  }

  // ADMIN já vê todo link ativo: marcar não muda nada, então não aparece
  const roleOptions = roles.data?.map((role) => role.name).filter((name) => name !== builtInRoles.admin) ?? [];
  const permissionOptions = permissions.data?.map((permission) => permission.name) ?? [];

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{link ? `Edit ${link.name}` : "New link"}</DialogTitle>
        <DialogDescription>
          {link ? "Changes show up in the hub right away." : "Add a platform to the hub and choose who can see it."}
        </DialogDescription>
      </DialogHeader>

      <FormAlert message={apiError} />

      <Field data-invalid={!!errors.name}>
        <FieldLabel htmlFor="link-name">Name</FieldLabel>
        <Input id="link-name" autoComplete="off" maxLength={100} aria-invalid={!!errors.name} {...form.register("name")} />
        <FieldError errors={[errors.name]} />
      </Field>

      <Field data-invalid={!!errors.url}>
        <FieldLabel htmlFor="link-url">Address</FieldLabel>
        <Input
          id="link-url"
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder="https://"
          maxLength={2048}
          aria-invalid={!!errors.url}
          {...form.register("url")}
        />
        <FieldError errors={[errors.url]} />
      </Field>

      <Field data-invalid={!!errors.description}>
        <FieldLabel htmlFor="link-description">Description</FieldLabel>
        <Textarea
          id="link-description"
          rows={2}
          maxLength={500}
          placeholder="What people use it for (optional)"
          aria-invalid={!!errors.description}
          {...form.register("description")}
        />
        <FieldError errors={[errors.description]} />
      </Field>

      <Controller
        control={form.control}
        name="active"
        render={({ field }) => (
          <Field orientation="horizontal" className="items-center justify-between rounded-lg border p-3">
            <div className="flex flex-col gap-0.5">
              <FieldLabel htmlFor="link-active">Show in the hub</FieldLabel>
              <FieldDescription>Off hides it from everyone, admins included.</FieldDescription>
            </div>
            <Switch id="link-active" checked={field.value} onCheckedChange={field.onChange} />
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="roles"
        render={({ field }) => (
          <OptionGroup
            legend="Roles"
            description="Everyone with one of these roles sees the link."
            emptyText="No roles to choose yet. Create them in Roles."
            loading={roles.isPending}
            options={roleOptions}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <Controller
        control={form.control}
        name="permissions"
        render={({ field }) => (
          <OptionGroup
            legend="Permissions"
            description="Everyone with one of these permissions sees it too."
            emptyText="No permissions yet. Create them in Permissions."
            loading={permissions.isPending}
            options={permissionOptions}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone} disabled={save.isPending}>
          Cancel
        </Button>
        <SubmitButton pending={save.isPending} className="w-full sm:w-auto">
          {link ? "Save" : "Add link"}
        </SubmitButton>
      </DialogFooter>
    </form>
  );
}

function OptionGroup({
  legend,
  description,
  emptyText,
  loading,
  options,
  value,
  onChange,
}: {
  legend: string;
  description: string;
  emptyText: string;
  loading: boolean;
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  // Um valor salvo que não existe mais na lista continua visível para poder ser desmarcado
  const all = [...new Set([...options, ...value])];

  function toggle(option: string, checked: boolean) {
    onChange(checked ? [...value, option] : value.filter((item) => item !== option));
  }

  return (
    <FieldSet className="gap-2">
      <FieldLegend variant="label">{legend}</FieldLegend>
      <FieldDescription>{description}</FieldDescription>
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : all.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {all.map((option) => {
            const id = `${legend}-${option}`;
            return (
              <Field key={option} orientation="horizontal" className="rounded-lg border px-3 py-2">
                <Checkbox id={id} checked={value.includes(option)} onCheckedChange={(checked) => toggle(option, checked === true)} />
                <FieldLabel htmlFor={id} className="font-mono text-sm font-normal">
                  {option}
                </FieldLabel>
              </Field>
            );
          })}
        </div>
      )}
    </FieldSet>
  );
}
