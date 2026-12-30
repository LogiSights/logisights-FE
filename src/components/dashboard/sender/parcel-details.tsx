"use client";

import { format } from "date-fns";
import { DetailField, DetailFieldGrid, DetailSection } from "@/components/shared/detail-sheet";
import { LoadState } from "@/components/shared/load-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useApi } from "@/lib/api/use-api";
import { describeEstimate } from "@/lib/estimate";
import { CITY_LABELS, PARCEL_TYPE_LABELS, STATUS_LABELS } from "@/lib/labels";
import { ksh, paymentLabel } from "@/lib/money";
import { trackingProgress } from "@/lib/sender/tracking";
import type { Parcel, ParcelHistoryEntry } from "@/types/models";
import { HandoverDetails } from "./handover-details";
import { PaymentPanel } from "./payment-panel";
import { StatusTimeline } from "./status-timeline";

const REFRESH_MS = 30_000;

/** One parcel with its progress, payment and history, kept up to date while it is open. */
export function ParcelDetails({ trackingId, onPaid }: { trackingId: string; onPaid?: () => void }) {
  const path = `/parcels/${encodeURIComponent(trackingId)}`;
  const { data: parcel, error, reload } = useApi<Parcel>(path, REFRESH_MS);
  const { data: history, reload: reloadHistory } = useApi<ParcelHistoryEntry[]>(
    `${path}/history`,
    REFRESH_MS
  );

  if (!parcel) return <LoadState error={error} onRetry={reload} />;

  const estimate = parcel.status === "DELIVERED" ? null : describeEstimate(parcel);

  function handlePaid() {
    reload();
    reloadHistory();
    onPaid?.();
  }

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <StatusBadge status={parcel.status} />
        <span className="text-sm text-muted-foreground">{paymentLabel(parcel)}</span>
      </div>

      <StatusTimeline {...trackingProgress(parcel, history)} />

      {estimate && <p className="text-sm">Estimated arrival {estimate}.</p>}

      {!parcel.ready && parcel.status === "PENDING" && (
        <PaymentPanel parcel={parcel} onPaid={handlePaid} />
      )}

      {parcel.status !== "DELIVERED" && <HandoverDetails parcel={parcel} />}

      <DetailSection title="Recipient">
        <DetailFieldGrid>
          <DetailField label="Name" value={parcel.recipientName} />
          <DetailField label="Phone" value={parcel.recipientPhone} />
        </DetailFieldGrid>
      </DetailSection>

      <DetailSection title="Shipment">
        <DetailFieldGrid>
          <DetailField label="From" value={CITY_LABELS[parcel.originCity]} />
          <DetailField label="To" value={CITY_LABELS[parcel.city]} />
          <DetailField
            label={parcel.pickupPointId ? "Pickup point" : "Delivery address"}
            value={parcel.destinationAddress}
          />
          <DetailField label="Weight" value={`${parcel.weightKg} kg`} />
          <DetailField label="Type" value={PARCEL_TYPE_LABELS[parcel.parcelType]} />
          <DetailField
            label={parcel.feePayer === "RECIPIENT" ? "Cost, paid by recipient" : "Cost"}
            value={ksh(parcel.costKes)}
          />
          {parcel.goodsAmountKes > 0 && (
            <DetailField label="Price of the goods" value={ksh(parcel.goodsAmountKes)} />
          )}
        </DetailFieldGrid>
      </DetailSection>

      {history && history.length > 0 && (
        <DetailSection title="History">
          <ol className="flex flex-col gap-3">
            {history.toReversed().map((entry) => (
              <li key={`${entry.createdAt}-${entry.status}`} className="flex flex-col gap-0.5 text-sm">
                <span className="font-medium">{STATUS_LABELS[entry.status]}</span>
                {entry.note && <span className="text-muted-foreground">{entry.note}</span>}
                <time dateTime={entry.createdAt} className="text-sm text-muted-foreground">
                  {format(new Date(entry.createdAt), "d MMM yyyy, HH:mm")}
                </time>
              </li>
            ))}
          </ol>
        </DetailSection>
      )}
    </>
  );
}
