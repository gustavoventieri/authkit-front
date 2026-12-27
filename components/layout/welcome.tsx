"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCurrentUser } from "@/providers/auth-provider";

export function Welcome() {
  const { user } = useCurrentUser();

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl font-semibold">Welcome, {user.name}</h1>
        </CardTitle>
        <CardDescription>You are signed in. Your platforms will show up here soon.</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-3 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-6">
          <dt className="text-muted-foreground">Email</dt>
          <dd>{user.email}</dd>
          <dt className="text-muted-foreground">Role</dt>
          <dd>
            <Badge variant="secondary">{user.role}</Badge>
          </dd>
          <dt className="text-muted-foreground">Permissions</dt>
          <dd className="flex flex-wrap gap-2">
            {user.permissions.length ? (
              user.permissions.map((permission) => (
                <Badge key={permission} variant="outline">
                  {permission}
                </Badge>
              ))
            ) : (
              <span>None</span>
            )}
          </dd>
        </dl>
      </CardContent>
    </Card>
  );
}
