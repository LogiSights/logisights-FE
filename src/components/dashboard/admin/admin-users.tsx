"use client";

import { useState } from "react";
import { format } from "date-fns";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { DetailField, DetailFieldGrid, DetailSection, DetailSheet } from "@/components/shared/detail-sheet";
import { LoadState } from "@/components/shared/load-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { useAuth } from "@/lib/auth/auth-context";
import { ROLE_LABELS } from "@/lib/labels";
import type { Role, User } from "@/types/models";

const ROLE_TABS = Object.entries({ ALL: "All", ...ROLE_LABELS });

function AccountBadge({ status }: { status: User["status"] }) {
  return (
    <Badge
      variant="outline"
      className={
        status === "ACTIVE"
          ? "border-success/30 bg-success/15 text-success"
          : "border-destructive/30 bg-destructive/15 text-destructive"
      }
    >
      {status === "ACTIVE" ? "Active" : "Suspended"}
    </Badge>
  );
}

export function AdminUsers() {
  const { user: me } = useAuth();
  const { data: users, error, reload } = useApi<User[]>("/admin/users");
  const { run, isBusy } = useAction();
  const [role, setRole] = useState<Role | "ALL">("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!users) return <LoadState error={error} onRetry={reload} />;

  const selected = users.find((user) => user.id === selectedId);

  async function handleSetStatus(user: User, status: User["status"]) {
    await run(
      () => api(`/admin/users/${user.id}/status`, "PATCH", { status }),
      `${user.name} ${status === "ACTIVE" ? "can sign in again" : "is suspended"}`
    );
    reload();
  }

  const columns: DataTableColumn<User>[] = [
    { key: "name", header: "Name", sortable: true, sortValue: (row) => row.name, accessor: (row) => row.name },
    { key: "email", header: "Email", accessor: (row) => row.email },
    { key: "role", header: "Role", accessor: (row) => ROLE_LABELS[row.role] },
    { key: "status", header: "Status", accessor: (row) => <AccountBadge status={row.status} /> },
    {
      key: "createdAt",
      header: "Joined",
      sortable: true,
      sortValue: (row) => row.createdAt,
      accessor: (row) => format(new Date(row.createdAt), "d MMM yyyy"),
    },
    {
      key: "action",
      header: "",
      accessor: (row) => (
        <Button size="sm" variant="outline" onClick={() => setSelectedId(row.id)}>
          Details
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-heading text-xl font-semibold">Users</h1>
        <Tabs value={role} onValueChange={(value) => setRole(value as Role | "ALL")}>
          <TabsList>
            {ROLE_TABS.map(([value, label]) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      <DataTable
        columns={columns}
        data={users.filter((user) => role === "ALL" || user.role === role)}
        getRowId={(row) => row.id}
        searchable
        searchPlaceholder="Search by name or email"
        searchAccessor={(row) => `${row.name} ${row.email}`}
        emptyMessage="No users found."
      />
      <DetailSheet
        open={selected !== undefined}
        onOpenChange={(open) => !open && setSelectedId(null)}
        title={selected?.name}
        description={selected && ROLE_LABELS[selected.role]}
      >
        {selected && (
          <>
            <div>
              <AccountBadge status={selected.status} />
            </div>
            <DetailSection title="Account">
              <DetailFieldGrid>
                <DetailField label="Email" value={selected.email} />
                <DetailField label="Phone" value={selected.phone ?? "-"} />
                <DetailField label="Email confirmed" value={selected.emailVerified ? "Yes" : "No"} />
                <DetailField label="Joined" value={format(new Date(selected.createdAt), "d MMM yyyy")} />
              </DetailFieldGrid>
            </DetailSection>
            {selected.id !== me?.id && (
              <DetailSection title="Access">
                {selected.status === "ACTIVE" ? (
                  <>
                    <p className="text-sm text-muted-foreground">
                      Suspending signs this person out straight away. You can undo it.
                    </p>
                    <Button
                      variant="destructive"
                      disabled={isBusy}
                      onClick={() => handleSetStatus(selected, "SUSPENDED")}
                    >
                      Suspend account
                    </Button>
                  </>
                ) : (
                  <Button disabled={isBusy} onClick={() => handleSetStatus(selected, "ACTIVE")}>
                    Restore account
                  </Button>
                )}
              </DetailSection>
            )}
          </>
        )}
      </DetailSheet>
    </div>
  );
}
