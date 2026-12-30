"use client";

import { useState } from "react";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { DetailSheet } from "@/components/shared/detail-sheet";
import { LoadState } from "@/components/shared/load-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { ROLE_LABELS } from "@/lib/labels";
import { ksh } from "@/lib/money";
import type { CashHolder, CashOverview, CashPayout } from "@/types/models";

const REFRESH_MS = 30_000;

function HandInForm({ holder, onDone }: { holder: CashHolder; onDone: () => void }) {
  const { run, isBusy } = useAction();

  async function handleConfirm() {
    await run(
      () => api("/admin/cash/hand-ins", "POST", { userId: holder.userId, amountKes: holder.heldKes }),
      `${ksh(holder.heldKes)} from ${holder.name} confirmed`
    );
    // Also after a refusal, because it means the amount has changed.
    onDone();
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-pretty">
        Count the cash first. Confirming settles all {holder.parcels} {holder.parcels === 1 ? "parcel" : "parcels"} and
        cannot be undone here.
      </p>
      <Button disabled={isBusy} onClick={handleConfirm}>
        I received {ksh(holder.heldKes)}
      </Button>
    </div>
  );
}

function PayoutForm({ payout, onDone }: { payout: CashPayout; onDone: () => void }) {
  const { run, isBusy } = useAction();
  const [reference, setReference] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    await run(
      () =>
        api("/admin/cash/payouts", "POST", {
          senderId: payout.senderId,
          amountKes: payout.readyKes,
          reference: reference.trim(),
        }),
      `Payout to ${payout.name} recorded`
    );
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-pretty">
        Send {ksh(payout.readyKes)} to {payout.name}
        {payout.phone && ` on ${payout.phone}`} yourself first. This only records it and tells them.
      </p>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="reference">M-Pesa code or bank reference</Label>
        <Input
          id="reference"
          maxLength={64}
          autoComplete="off"
          value={reference}
          onChange={(event) => setReference(event.target.value)}
        />
      </div>
      <Button type="submit" disabled={isBusy || !reference.trim()}>
        I sent {ksh(payout.readyKes)}
      </Button>
    </form>
  );
}

export function AdminCash() {
  const { data, error, reload } = useApi<CashOverview>("/admin/cash", REFRESH_MS);
  const [holder, setHolder] = useState<CashHolder | null>(null);
  const [payout, setPayout] = useState<CashPayout | null>(null);

  const holderColumns: DataTableColumn<CashHolder>[] = [
    { key: "name", header: "Name", accessor: (row) => row.name },
    { key: "role", header: "Role", accessor: (row) => ROLE_LABELS[row.role] },
    { key: "phone", header: "Phone", accessor: (row) => row.phone ?? "-" },
    { key: "parcels", header: "Parcels", accessor: (row) => row.parcels },
    { key: "held", header: "Cash", accessor: (row) => ksh(row.heldKes) },
    {
      key: "action",
      header: "",
      accessor: (row) => (
        <Button size="sm" onClick={() => setHolder(row)}>
          Confirm cash
        </Button>
      ),
    },
  ];

  const payoutColumns: DataTableColumn<CashPayout>[] = [
    { key: "name", header: "Sender", accessor: (row) => row.name },
    { key: "phone", header: "Phone", accessor: (row) => row.phone ?? "-" },
    { key: "ready", header: "Ready to send", accessor: (row) => ksh(row.readyKes) },
    { key: "waiting", header: "Not handed in yet", accessor: (row) => ksh(row.waitingKes) },
    {
      key: "action",
      header: "",
      accessor: (row) =>
        row.readyKes > 0 && (
          <Button size="sm" onClick={() => setPayout(row)}>
            Record payout
          </Button>
        ),
    },
  ];

  function handleDone() {
    setHolder(null);
    setPayout(null);
    reload();
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-[25px] leading-tight font-extrabold tracking-tight">Cash on delivery</h1>
      {!data ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-extrabold tracking-tight">With drivers and pickup agents</h2>
            {data.holders.length === 0 ? (
              <p className="text-muted-foreground">Nobody has cash to hand in.</p>
            ) : (
              <DataTable columns={holderColumns} data={data.holders} getRowId={(row) => row.userId} />
            )}
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-extrabold tracking-tight">Owed to senders for goods</h2>
            {data.payouts.length === 0 ? (
              <p className="text-muted-foreground">Every sender has been paid.</p>
            ) : (
              <DataTable columns={payoutColumns} data={data.payouts} getRowId={(row) => row.senderId} />
            )}
          </section>
        </>
      )}

      <DetailSheet
        open={holder !== null}
        onOpenChange={(open) => !open && setHolder(null)}
        title={holder?.name}
        description="Cash handed in"
      >
        {holder && <HandInForm holder={holder} onDone={handleDone} />}
      </DetailSheet>
      <DetailSheet
        open={payout !== null}
        onOpenChange={(open) => !open && setPayout(null)}
        title={payout?.name}
        description="Payout for goods"
      >
        {payout && <PayoutForm payout={payout} onDone={handleDone} />}
      </DetailSheet>
    </div>
  );
}
