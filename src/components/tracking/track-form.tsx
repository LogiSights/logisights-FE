"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field } from "@/components/look/field";
import { Button } from "@/components/ui/button";
import { trackingIdFrom, trackingPath } from "@/lib/tracking-id";

export function TrackForm({ buttonVariant = "default" }: { buttonVariant?: "default" | "secondary" }) {
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string>();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trackingId = trackingIdFrom(typed);
    if (trackingId) router.push(trackingPath(trackingId));
    else setError("Enter a tracking ID like LGS-7KQ2MX");
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Field
        id="trackingId"
        label="Tracking ID"
        placeholder="LGS-7KQ2MX"
        autoComplete="off"
        autoCapitalize="characters"
        value={typed}
        error={error}
        hint="It is on the parcel label and in the message we sent you."
        onChange={(event) => {
          setTyped(event.target.value);
          setError(undefined);
        }}
      />
      <Button type="submit" size="xl" variant={buttonVariant}>
        Track parcel
      </Button>
    </form>
  );
}
