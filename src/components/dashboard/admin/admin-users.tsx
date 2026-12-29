"use client";

import { useState } from "react";
import { format } from "date-fns";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { DetailField, DetailFieldGrid, DetailSection, DetailSheet } from "@/components/shared/detail-sheet";
import { LoadState } from "@/components/shared/load-state";
import { OptionsSelect } from "@/components/shared/options-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { useAuth } from "@/lib/auth/auth-context";
import { CITY_LABELS, ROLE_LABELS } from "@/lib/labels";
import type { City, Role, User } from "@/types/models";

const ROLE_TABS = Object.entries({ ALL: "All", ...ROLE_LABELS });

const ACCOUNT_STATES: Record<User["status"], { label: string; className: string }> = {
  PENDING: { label: "Waiting", className: "border-warning/50 bg-warning/20 text-foreground" },
  ACTIVE: { label: "Active", className: "border-success/30 bg-success/15 text-success" },
  SUSPENDED: { label: "Suspended", className: "border-destructive/30 bg-destructive/15 text-destructive" },
};

function AccountBadge({ status }: { status: User["status"] }) {
  return (
    <Badge
      variant="outline"
      className={
        ACCOUNT_STATES[status].className
      }
    >
      {ACCOUNT_STATES[status].label}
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

  const waiting = users.filter((user) => user.status === "PENDING");
  const selected = users.find((user) => user.id === selectedId);

  async function handleSetStatus(user: User, status: "ACTIVE" | "SUSPENDED") {
    const outcome =
      user.status === "PENDING"
        ? { ACTIVE: "is approved", SUSPENDED: "is declined" }
        : { ACTIVE: "can sign in again", SUSPENDED: "is suspended" };
    await run(
      () => api(`/admin/users/${user.id}/status`, "PATCH", { status }),
      `${user.name} ${outcome[status]}`
    );
    reload();
  }

  async function handleSetCity(user: User, city: City) {
    await run(
      () => api(`/admin/drivers/${user.id}/city`, "PATCH", { city }),
      `${user.name} collects in ${CITY_LABELS[city]}`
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
        <h1 className="font-heading text-[32px] leading-tight font-extrabold tracking-tight">Users</h1>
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
      {waiting.length > 0 && (
        <section className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-warning/50 bg-card p-4">
          <div>
            <h2 className="font-heading text-lg font-bold">Waiting for approval ({waiting.length})</h2>
            <p className="text-[15px] text-muted-foreground">
              They cannot sign in yet. Call them and check who they are before you approve.
            </p>
          </div>
          <ul className="flex flex-col divide-y divide-border">
            {waiting.map((user) => (
              <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 py-3 last:pb-0">
                <div className="flex min-w-0 flex-col gap-0.5 text-[15px]">
                  <span className="font-medium">
                    {user.name}, {ROLE_LABELS[user.role].toLowerCase()}
                    {user.baseCity && ` in ${CITY_LABELS[user.baseCity]}`}
                  </span>
                  <span className="break-words text-muted-foreground">
                    {user.phone ?? "No phone"}, {user.email}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Decline ${user.name}`}
                    disabled={isBusy}
                    onClick={() => handleSetStatus(user, "SUSPENDED")}
                  >
                    Decline
                  </Button>
                  <Button
                    size="sm"
                    aria-label={`Approve ${user.name}`}
                    disabled={isBusy}
                    onClick={() => handleSetStatus(user, "ACTIVE")}
                  >
                    Approve
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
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
            {selected.role === "DRIVER" && (
              <DetailSection title="Assignment">
                <Label htmlFor="baseCity">Collects parcels in</Label>
                <OptionsSelect
                  id="baseCity"
                  placeholder="Choose a city"
                  options={CITY_LABELS}
                  value={selected.baseCity}
                  onChange={(city) => handleSetCity(selected, city)}
                />
                {!selected.baseCity && (
                  <p className="text-[15px] text-muted-foreground">
                    Without a city, this driver only gets parcels you assign by hand.
                  </p>
                )}
              </DetailSection>
            )}
            {selected.id !== me?.id && selected.status !== "PENDING" && (
              <DetailSection title="Access">
                {selected.status === "ACTIVE" ? (
                  <>
                    <p className="text-[15px] text-muted-foreground">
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
