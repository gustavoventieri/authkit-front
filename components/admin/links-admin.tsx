"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, KeyRound, LayoutGrid, LockKeyhole, Pencil, Plus, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { AccessExplainer } from "@/components/admin/access-explainer";
import { TagPicker } from "@/components/admin/tag-picker";
import { ListToolbar, useClientList } from "@/components/admin/list-controls";
import { EmptyList, ListSkeleton, LoadError } from "@/components/admin/named-items-admin";
import { AsideCard, SectionWithAside } from "@/components/settings/section-aside";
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
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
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
    [link.name, link.url, link.tag ?? "", link.description ?? "", ...link.roles, ...link.permissions].join(" "),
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
      <section className="flex flex-col gap-4 sm:gap-6">
        <SectionHeader title="Links" description="The platforms shown in the hub, and who can see each one.">
          <Button onClick={() => setEditing("new")} className="hidden sm:inline-flex">
            <Plus aria-hidden="true" />
            New link
          </Button>
        </SectionHeader>

        <ListToolbar
          search={list.search}
          onSearchChange={list.setSearch}
          searchLabel="Search links"
          searchPlaceholder="Search links"
          pager={list.pager}
          action={
            <Button onClick={() => setEditing("new")} aria-label="New link">
              <Plus aria-hidden="true" />
              New
            </Button>
          }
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

  return (
    <li className={cn("flex items-center gap-4 rounded-xl border bg-card p-4", !link.active && "opacity-70")}>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border bg-muted font-semibold text-muted-foreground">
        {initials(link.name)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium">{link.name}</span>
          {link.tag && (
            <Badge variant="secondary" className="shrink-0">
              {link.tag}
            </Badge>
          )}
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
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <AccessPopover link={link} />
        <Button variant="ghost" size="icon-sm" aria-label={`Edit ${link.name}`} title="Edit" onClick={onEdit}>
          <Pencil aria-hidden="true" />
        </Button>
        <ConfirmDestructiveAction
          label={`Delete ${link.name}`}
          title={`Delete ${link.name}?`}
          description="It disappears from the hub for everyone. To hide it for a while, turn it off instead."
          confirmLabel="Delete"
          iconOnly
          onConfirm={onDelete}
        />
      </div>
    </li>
  );
}

/** Cadeado: quem vê o link (papéis e permissões), sem ocupar espaço na lista. */
function AccessPopover({ link }: { link: AdminLink }) {
  const adminsOnly = link.roles.length === 0 && link.permissions.length === 0;

  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label={`Who sees ${link.name}`} title="Who sees it" />}
        className="data-popup-open:bg-muted"
      >
        <LockKeyhole aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <PopoverHeader>
          <PopoverTitle>Who sees {link.name}</PopoverTitle>
          <PopoverDescription>
            {adminsOnly ? "No roles or permissions: only admins see it." : "Anyone with one of these, plus admins."}
          </PopoverDescription>
        </PopoverHeader>
        {!adminsOnly && (
          <div className="flex flex-col gap-3">
            <AccessGroup icon={ShieldCheck} title="Roles" items={link.roles} />
            <AccessGroup icon={KeyRound} title="Permissions" items={link.permissions} />
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

function AccessGroup({ icon: Icon, title, items }: { icon: typeof ShieldCheck; title: string; items: string[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</span>
      {items.length === 0 ? (
        <span className="text-sm text-muted-foreground">None</span>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {items.map((item) => (
            <Badge key={item} variant="outline" className="gap-1 font-mono">
              <Icon aria-hidden="true" />
              {item}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

function LinkDialog({ editing, onClose }: { editing: Editing; onClose: () => void }) {
  const save = useSaveLink();

  return (
    <Dialog open={editing !== null} onOpenChange={(open) => !open && !save.isPending && onClose()}>
      <DialogContent className="sm:max-w-xl">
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
      tag: link?.tag ?? "",
      active: link?.active ?? true,
      roles: link?.roles ?? [],
      permissions: link?.permissions ?? [],
    },
  });
  const { errors } = form.formState;
  const apiError = save.error ? getErrorMessage(save.error) : null;

  function onSubmit(values: LinkFormValues) {
    save.mutate(
      { id: link?.id, link: { ...values, description: values.description || null, tag: values.tag || null } },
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
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-col gap-4">
      <DialogHeader>
        <DialogTitle>{link ? `Edit ${link.name}` : "New link"}</DialogTitle>
        <DialogDescription>
          {link ? "Changes show up in the hub right away." : "Add a platform to the hub and choose who can see it."}
        </DialogDescription>
      </DialogHeader>
      <DialogBody className="gap-5">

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

      <Field data-invalid={!!errors.tag}>
        <FieldLabel htmlFor="link-tag">Tag</FieldLabel>
        <Input
          id="link-tag"
          autoComplete="off"
          maxLength={24}
          placeholder="Finance"
          aria-invalid={!!errors.tag}
          aria-describedby="link-tag-hint"
          {...form.register("tag")}
        />
        <FieldDescription id="link-tag-hint">One word that helps people remember what it is. Shown in the hub list.</FieldDescription>
        <FieldError errors={[errors.tag]} />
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
          <TagPicker
            label="Roles"
            placeholder="Add a role"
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
          <TagPicker
            label="Permissions"
            placeholder="Add a permission"
            description="Everyone with one of these permissions sees it too."
            emptyText="No permissions yet. Create them in Permissions."
            loading={permissions.isPending}
            options={permissionOptions}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      </DialogBody>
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
