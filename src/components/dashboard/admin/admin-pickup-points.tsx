"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { DetailSheet } from "@/components/shared/detail-sheet";
import { LoadState } from "@/components/shared/load-state";
import { OptionsSelect } from "@/components/shared/options-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { CITY_LABELS } from "@/lib/labels";
import type { AdminPickupPoint, City, User } from "@/types/models";

const NO_AGENT = "NONE";

function PointForm({
  point,
  agents,
  onSaved,
}: {
  point: AdminPickupPoint | null;
  agents: User[];
  onSaved: () => void;
}) {
  const { run, isBusy } = useAction();
  const [name, setName] = useState(point?.name ?? "");
  const [address, setAddress] = useState(point?.address ?? "");
  const [city, setCity] = useState<City>(point?.city ?? "NAIROBI");
  const [agentId, setAgentId] = useState(point?.staffUserId ?? NO_AGENT);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const body = { name, address, city, staffUserId: agentId === NO_AGENT ? null : agentId };
    const saved = await run(
      () =>
        point
          ? api(`/admin/pickup-points/${point.id}`, "PUT", body)
          : api("/admin/pickup-points", "POST", body),
      `${name} saved`
    );
    if (saved) onSaved();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={(event) => setName(event.target.value)} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="address">Address</Label>
        <Input id="address" value={address} onChange={(event) => setAddress(event.target.value)} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="city">City</Label>
        <OptionsSelect id="city" options={CITY_LABELS} value={city} onChange={setCity} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="agent">Pickup agent</Label>
        <OptionsSelect
          id="agent"
          options={{
            [NO_AGENT]: "No agent yet",
            ...Object.fromEntries(agents.map((agent) => [agent.id, `${agent.name}, ${agent.email}`])),
          }}
          value={agentId}
          onChange={setAgentId}
        />
      </div>
      <Button type="submit" disabled={isBusy || !name.trim() || !address.trim()}>
        Save
      </Button>
    </form>
  );
}

export function AdminPickupPoints() {
  const points = useApi<AdminPickupPoint[]>("/admin/pickup-points");
  const users = useApi<User[]>("/admin/users");
  const [editing, setEditing] = useState<AdminPickupPoint | "new" | null>(null);

  const columns: DataTableColumn<AdminPickupPoint>[] = [
    { key: "name", header: "Name", sortable: true, sortValue: (row) => row.name, accessor: (row) => row.name },
    { key: "address", header: "Address", accessor: (row) => row.address },
    { key: "city", header: "City", accessor: (row) => CITY_LABELS[row.city] },
    { key: "agent", header: "Agent", accessor: (row) => row.staffName ?? "No agent yet" },
    {
      key: "action",
      header: "",
      accessor: (row) => (
        <Button size="sm" variant="outline" onClick={() => setEditing(row)}>
          Edit
        </Button>
      ),
    },
  ];

  if (!points.data || !users.data) {
    return (
      <LoadState
        error={points.error ?? users.error}
        onRetry={() => {
          points.reload();
          users.reload();
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-[25px] leading-tight font-extrabold tracking-tight">Pickup points</h1>
        <Button className="gap-1.5" onClick={() => setEditing("new")}>
          <Plus size={16} aria-hidden="true" />
          Add pickup point
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={points.data}
        getRowId={(row) => row.id}
        searchable
        searchPlaceholder="Search by name or address"
        searchAccessor={(row) => `${row.name} ${row.address} ${CITY_LABELS[row.city]}`}
        emptyMessage="No pickup points found."
      />
      <DetailSheet
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={editing === "new" ? "Add pickup point" : editing?.name}
        description="Recipients collect parcels here"
      >
        {editing && (
          <PointForm
            key={editing === "new" ? "new" : editing.id}
            point={editing === "new" ? null : editing}
            agents={users.data.filter((user) => user.role === "PICKUP" && user.status === "ACTIVE")}
            onSaved={() => {
              setEditing(null);
              points.reload();
            }}
          />
        )}
      </DetailSheet>
    </div>
  );
}
