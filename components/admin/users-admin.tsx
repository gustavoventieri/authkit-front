"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Plus, ShieldOff, UserCog, UserPlus, X } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { ADMIN_PAGE_SIZE, ListToolbar } from "@/components/admin/list-controls";
import { AccessExplainer } from "@/components/admin/access-explainer";
import { EmptyList, ListSkeleton, LoadError } from "@/components/admin/named-items-admin";
import { AsideCard, SectionWithAside } from "@/components/settings/section-aside";
import { SectionHeader } from "@/components/settings/section-placeholder";
import { TemporaryPassword } from "@/components/admin/temporary-password";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  useAdminUsers,
  useAssignRole,
  useCreateUser,
  useGrantPermission,
  usePermissions,
  useResetMfa,
  useResetPassword,
  useRevokePermission,
  useRoles,
  useUserPermissions,
} from "@/hooks/admin/use-admin";
import { isApiError } from "@/lib/api-error";
import { getErrorMessage } from "@/lib/api-messages";
import { initials } from "@/lib/links";
import { createUserSchema, mfaResetSchema, type CreateUserValues } from "@/schemas/admin";
import { useCurrentUser } from "@/providers/auth-provider";
import type { AdminUser, CreatedUser } from "@/types";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export function UsersAdmin() {
  const { user: me } = useCurrentUser();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState<number>(ADMIN_PAGE_SIZE);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  // A busca só vai para a API quando o React sobra tempo: digitar rápido não dispara uma requisição por letra
  const query = useDeferredValue(search.trim());
  const users = useAdminUsers(query, page, pageSize);

  const data = users.data;
  // O painel usa a versão mais recente da lista: depois de trocar o papel, o usuário já aparece atualizado
  const selected = data?.items.find((user) => user.id === selectedId) ?? null;

  return (
    <SectionWithAside
      aside={
        <>
          <AsideCard icon={UserCog} title="Manage someone">
            <p>
              Open Manage on a person to change their role, grant or remove permissions, or reset their password or
              two-factor.
            </p>
            <p>You can&apos;t do that to your own account. Ask another admin.</p>
          </AsideCard>
          <AsideCard icon={UserPlus} title="New accounts">
            <p>
              There&apos;s no public sign-up. Create the account here and send the temporary password privately. On the
              first sign-in they set up two-factor and then choose their own password.
            </p>
          </AsideCard>
          <AccessExplainer />
        </>
      }
    >
    <section className="flex flex-col gap-4 sm:gap-6">
      <SectionHeader title="Users" description="Create accounts, change roles and permissions, and reset access.">
        <Button onClick={() => setCreating(true)} className="hidden sm:inline-flex">
          <Plus aria-hidden="true" />
          New user
        </Button>
      </SectionHeader>

      <ListToolbar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(0);
        }}
        searchLabel="Search users"
        searchPlaceholder="Search by name or email"
        action={
          <Button onClick={() => setCreating(true)} aria-label="New user">
            <Plus aria-hidden="true" />
            New
          </Button>
        }
        pager={{
          page,
          pageSize,
          total: data?.totalElements ?? 0,
          onPageChange: setPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setPage(0);
          },
          loading: users.isFetching,
        }}
      />

      {users.isPending ? (
        <ListSkeleton rows={6} />
      ) : users.error ? (
        <LoadError error={users.error} onRetry={() => users.refetch()} retrying={users.isFetching} />
      ) : data && data.items.length === 0 ? (
        <EmptyList>{query ? `Nobody matches “${query}”.` : "No users yet."}</EmptyList>
      ) : (
        data && (
          <>
            <ul className="flex flex-col gap-2" aria-busy={users.isFetching}>
              {data.items.map((user) => (
                <UserRow key={user.id} user={user} isMe={user.id === me.id} onManage={() => setSelectedId(user.id)} />
              ))}
            </ul>
          </>
        )
      )}

      <Sheet open={selected !== null} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent className="overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-md">
          {selected && <ManageUser key={selected.id} user={selected} isMe={selected.id === me.id} />}
        </SheetContent>
      </Sheet>
    </section>
      <CreateUserDialog open={creating} onOpenChange={setCreating} />
    </SectionWithAside>
  );
}

function UserRow({ user, isMe, onManage }: { user: AdminUser; isMe: boolean; onManage: () => void }) {
  return (
    <li className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
        {initials(user.name)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium">{user.name}</span>
          {isMe && <Badge className="shrink-0 bg-link/15 text-link">You</Badge>}
        </div>
        <span className="truncate text-sm text-muted-foreground">{user.email}</span>
      </div>
      <UserBadges user={user} />
      <Button variant="ghost" size="sm" onClick={onManage}>
        <UserCog aria-hidden="true" />
        Manage
      </Button>
    </li>
  );
}

function UserBadges({ user }: { user: AdminUser }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <Badge variant="secondary" className="font-mono">
        {user.role}
      </Badge>
      {user.mfaStatus !== "ENABLED" && <Badge variant="outline">2FA not set up</Badge>}
      {!user.verified && <Badge variant="outline">Email not verified</Badge>}
      {user.mustChangePassword && <Badge variant="outline">Temporary password</Badge>}
      {!user.active && <Badge variant="destructive">Inactive</Badge>}
    </div>
  );
}

/** Painel lateral de um usuário: papel, permissões e 2FA. */
function ManageUser({ user, isMe }: { user: AdminUser; isMe: boolean }) {
  return (
    <>
      <SheetHeader className="gap-3 border-b pb-5">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted font-semibold text-muted-foreground">
            {initials(user.name)}
          </span>
          <div className="flex min-w-0 flex-col">
            <SheetTitle className="truncate">{user.name}</SheetTitle>
            <SheetDescription className="truncate">{user.email}</SheetDescription>
          </div>
        </div>
        <UserBadges user={user} />
        <p className="text-xs text-muted-foreground">Joined {dateFormat.format(new Date(user.createdAt))}</p>
      </SheetHeader>

      <div className="flex flex-col divide-y px-4">
        <RoleSection user={user} isMe={isMe} />
        <PermissionsSection user={user} />
        <PasswordSection user={user} isMe={isMe} />
        <MfaSection user={user} isMe={isMe} />
      </div>
    </>
  );
}

function PanelSection({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 py-5">
      <div className="flex flex-col gap-0.5">
        <h3 className="font-medium">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

function RoleSection({ user, isMe }: { user: AdminUser; isMe: boolean }) {
  const roles = useRoles();
  const assign = useAssignRole();
  const [role, setRole] = useState(user.role);

  function save() {
    assign.mutate(
      { userId: user.id, role },
      {
        onSuccess: () => toast.success(`${user.name} is now ${role}.`),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  }

  return (
    <PanelSection title="Role" description={isMe ? "You can't change your own role. Ask another admin." : "Links shared with this role show up for them."}>
      <div className="flex gap-2">
        <Select value={role} onValueChange={(value) => value && setRole(value)} disabled={isMe || roles.isPending}>
          <SelectTrigger aria-label="Role" className="min-w-0 flex-1 font-mono data-[size=default]:h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(roles.data ?? [{ id: 0, name: user.role, system: false }]).map((item) => (
              <SelectItem key={item.id} value={item.name} className="font-mono">
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!isMe && (
          <Button variant="outline" className="h-9 shrink-0" onClick={save} disabled={role === user.role || assign.isPending}>
            {assign.isPending && <Spinner aria-hidden="true" />}
            Change
          </Button>
        )}
      </div>
    </PanelSection>
  );
}

function PermissionsSection({ user }: { user: AdminUser }) {
  const granted = useUserPermissions(user.id);
  const all = usePermissions();
  const grant = useGrantPermission();
  const revoke = useRevokePermission();
  const [choice, setChoice] = useState<string | null>(null);

  const grantedNames = granted.data?.map((permission) => permission.name) ?? [];
  const available = all.data?.filter((permission) => !grantedNames.includes(permission.name)) ?? [];

  function onGrant() {
    if (!choice) return;
    grant.mutate(
      { userId: user.id, permission: choice },
      {
        onSuccess: () => {
          toast.success(`Granted ${choice}.`);
          setChoice(null);
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  }

  function onRevoke(permission: string) {
    revoke.mutate(
      { userId: user.id, permission },
      {
        onSuccess: () => toast.success(`Removed ${permission}.`),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  }

  return (
    <PanelSection title="Permissions" description="Extra access on top of the role.">
      {granted.isPending ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : granted.error ? (
        <FormAlert message={getErrorMessage(granted.error)} />
      ) : grantedNames.length === 0 ? (
        <p className="text-sm text-muted-foreground">No permissions.</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {grantedNames.map((name) => (
            <li key={name}>
              <Badge variant="outline" className="h-7 gap-1 pr-1 font-mono">
                <KeyRound aria-hidden="true" />
                {name}
                <button
                  type="button"
                  aria-label={`Remove ${name}`}
                  disabled={revoke.isPending}
                  onClick={() => onRevoke(name)}
                  className="ml-0.5 rounded-sm p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-50"
                >
                  <X className="size-3.5" />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
      )}

      {all.data && available.length > 0 && (
        <div className="flex gap-2">
          <Select value={choice} onValueChange={(value) => setChoice(value)}>
            <SelectTrigger aria-label="Permission to grant" className="min-w-0 flex-1 font-mono data-[size=default]:h-9">
              <SelectValue placeholder="Choose a permission" />
            </SelectTrigger>
            <SelectContent>
              {available.map((permission) => (
                <SelectItem key={permission.id} value={permission.name} className="font-mono">
                  {permission.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-9 shrink-0" onClick={onGrant} disabled={!choice || grant.isPending}>
            {grant.isPending ? <Spinner aria-hidden="true" /> : <Plus aria-hidden="true" />}
            Grant
          </Button>
        </div>
      )}
      {all.data && all.data.length === 0 && (
        <p className="text-sm text-muted-foreground">Create permissions in Permissions first.</p>
      )}
    </PanelSection>
  );
}

function MfaSection({ user, isMe }: { user: AdminUser; isMe: boolean }) {
  const [open, setOpen] = useState(false);
  const enabled = user.mfaStatus === "ENABLED";

  return (
    <PanelSection
      title="Two-factor authentication"
      description={
        isMe
          ? "You can't reset your own two-factor authentication. Ask another admin."
          : enabled
            ? "On. Reset it if they lost their phone and their recovery codes."
            : "Not set up yet. They'll set it up on their next sign-in."
      }
    >
      {!isMe && enabled && (
        <>
          <Button variant="destructive" className="w-fit" onClick={() => setOpen(true)}>
            <ShieldOff aria-hidden="true" />
            Reset two-factor
          </Button>
          <ResetMfaDialog user={user} open={open} onOpenChange={setOpen} />
        </>
      )}
    </PanelSection>
  );
}

function ResetMfaDialog({ user, open, onOpenChange }: { user: AdminUser; open: boolean; onOpenChange: (open: boolean) => void }) {
  const reset = useResetMfa();
  const form = useForm<{ reason: string }>({ resolver: zodResolver(mfaResetSchema), defaultValues: { reason: "" } });
  const error = form.formState.errors.reason;

  function onSubmit({ reason }: { reason: string }) {
    reset.mutate(
      { userId: user.id, reason },
      {
        onSuccess: (result) => {
          toast.success(
            `Two-factor reset for ${user.name}. ${result.revokedSessions} ${result.revokedSessions === 1 ? "session was" : "sessions were"} signed out.`,
          );
          form.reset();
          onOpenChange(false);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !reset.isPending && onOpenChange(next)}>
      <DialogContent>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Reset two-factor for {user.name}?</DialogTitle>
            <DialogDescription>
              They&apos;re signed out everywhere and set up a new authenticator on their next sign-in. Only do this after
              confirming who they are.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
          <FormAlert message={reset.error ? getErrorMessage(reset.error) : null} />
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor="mfa-reason">Reason</FieldLabel>
            <Textarea
              id="mfa-reason"
              rows={3}
              maxLength={500}
              placeholder="e.g. Lost phone, identity confirmed on a video call"
              aria-invalid={!!error}
              {...form.register("reason")}
            />
            <FieldDescription>Kept in the audit log.</FieldDescription>
            <FieldError errors={[error]} />
          </Field>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={reset.isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={reset.isPending} aria-busy={reset.isPending}>
              {reset.isPending ? <Spinner aria-hidden="true" /> : <ShieldOff aria-hidden="true" />}
              Reset two-factor
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CreateUserDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const create = useCreateUser();

  return (
    <Dialog open={open} onOpenChange={(next) => !create.isPending && onOpenChange(next)}>
      <DialogContent>
        {/* key: cada abertura começa do zero (sem a senha da conta anterior) */}
        {open && <CreateUserForm key={String(open)} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function CreateUserForm({ onDone }: { onDone: () => void }) {
  const create = useCreateUser();
  const roles = useRoles();
  const [created, setCreated] = useState<CreatedUser | null>(null);
  const form = useForm<CreateUserValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { name: "", email: "", role: "USER" },
  });
  const { errors } = form.formState;

  function onSubmit(values: CreateUserValues) {
    create.mutate(values, {
      onSuccess: (result) => {
        setCreated(result);
        toast.success(`Account created for ${result.user.name}.`);
      },
      onError: (error) => {
        if (isApiError(error, 400) && error.message === "Email already registered") {
          form.setError("email", { message: "There's already an account with this email." }, { shouldFocus: true });
        }
      },
    });
  }

  if (created) {
    return (
      <div className="flex flex-col gap-4">
        <DialogHeader>
          <DialogTitle>Account created</DialogTitle>
          <DialogDescription>
            {created.user.name} can sign in with this temporary password.
          </DialogDescription>
        </DialogHeader>
        <TemporaryPassword password={created.temporaryPassword} email={created.user.email} />
        <DialogFooter>
          <Button onClick={onDone}>Done</Button>
        </DialogFooter>
      </div>
    );
  }

  const apiError = create.error && !errors.email ? getErrorMessage(create.error) : null;

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-col gap-4">
      <DialogHeader>
        <DialogTitle>New user</DialogTitle>
        <DialogDescription>We&apos;ll generate a temporary password for you to send them.</DialogDescription>
      </DialogHeader>
      <DialogBody>
      <FormAlert message={apiError} />
      <Field data-invalid={!!errors.name}>
        <FieldLabel htmlFor="new-user-name">Name</FieldLabel>
        <Input id="new-user-name" autoComplete="off" maxLength={100} aria-invalid={!!errors.name} {...form.register("name")} />
        <FieldError errors={[errors.name]} />
      </Field>
      <Field data-invalid={!!errors.email}>
        <FieldLabel htmlFor="new-user-email">Email</FieldLabel>
        <Input
          id="new-user-email"
          type="email"
          autoComplete="off"
          spellCheck={false}
          maxLength={255}
          aria-invalid={!!errors.email}
          {...form.register("email")}
        />
        <FieldError errors={[errors.email]} />
      </Field>
      <Controller
        control={form.control}
        name="role"
        render={({ field }) => (
          <Field data-invalid={!!errors.role}>
            <FieldLabel id="new-user-role-label">Role</FieldLabel>
            <Select value={field.value} onValueChange={(value) => value && field.onChange(value)} disabled={roles.isPending}>
              <SelectTrigger aria-labelledby="new-user-role-label" className="w-full font-mono data-[size=default]:h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(roles.data ?? [{ id: 0, name: "USER", system: true }]).map((role) => (
                  <SelectItem key={role.id} value={role.name} className="font-mono">
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError errors={[errors.role]} />
          </Field>
        )}
      />
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone} disabled={create.isPending}>
          Cancel
        </Button>
        <SubmitButton pending={create.isPending} className="w-full sm:w-auto">
          Create account
        </SubmitButton>
      </DialogFooter>
    </form>
  );
}

function PasswordSection({ user, isMe }: { user: AdminUser; isMe: boolean }) {
  const reset = useResetPassword();
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);

  async function onReset() {
    try {
      setTemporaryPassword(await reset.mutateAsync(user.id));
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }

  return (
    <PanelSection
      title="Password"
      description={
        isMe
          ? "Change your own password in Settings → Password."
          : user.mustChangePassword
            ? "They still have a temporary password and will choose their own on the next sign-in."
            : "If they forgot it, set a temporary one. Two-factor stays as it is."
      }
    >
      {!isMe && (
        <>
          <ConfirmDestructiveAction
            label="Reset password"
            title={`Reset ${user.name}'s password?`}
            description="They're signed out everywhere and get a new temporary password, which you send them. Their two-factor stays the same."
            icon={KeyRound}
            className="w-fit"
            onConfirm={onReset}
          />
          <Dialog open={temporaryPassword !== null} onOpenChange={(open) => !open && setTemporaryPassword(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New temporary password</DialogTitle>
                <DialogDescription>{user.name} was signed out and can sign in with this password.</DialogDescription>
              </DialogHeader>
              {temporaryPassword && <TemporaryPassword password={temporaryPassword} email={user.email} />}
              <DialogFooter>
                <Button onClick={() => setTemporaryPassword(null)}>Done</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </PanelSection>
  );
}
