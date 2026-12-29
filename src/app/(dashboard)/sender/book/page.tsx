import { Suspense } from "react";
import { BookingWizard } from "@/components/dashboard/sender/booking-wizard";

export default function BookParcelPage() {
  return (
    <Suspense>
      <BookingWizard />
    </Suspense>
  );
}
