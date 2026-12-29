import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "@/lib/labels";
import type { ParcelStatus } from "@/types/models";

const STATUS_STYLES: Record<ParcelStatus, string> = {
  PENDING: "bg-warning/15 text-warning border-warning/30",
  COLLECTED: "bg-info/15 text-info border-info/30",
  IN_TRANSIT: "bg-info/15 text-info border-info/30",
  ARRIVED: "bg-warning/15 text-warning border-warning/30",
  OUT_FOR_DELIVERY: "bg-info/15 text-info border-info/30",
  READY_FOR_PICKUP: "bg-warning/15 text-warning border-warning/30",
  DELIVERED: "bg-success/15 text-success border-success/30",
  FAILED: "bg-destructive/15 text-destructive border-destructive/30",
};

export function StatusBadge({
  status,
  className,
}: {
  status: ParcelStatus;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(STATUS_STYLES[status], className)}
    >
      {STATUS_LABELS[status]}
    </Badge>
  );
}
