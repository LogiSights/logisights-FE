"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type QrScanner from "qr-scanner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { trackingIdFrom } from "@/lib/tracking-id";
import { cn } from "@/lib/utils";
import { Field } from "./field";
import { LOOK_CLASS } from "./look";

type Camera = "off" | "starting" | "on" | "refused" | "missing";

const HELP: Record<Camera, string> = {
  off: "Your browser will ask to use the camera. We use it only to read the code, and nothing is recorded.",
  starting: "Choose Allow if your browser asks about the camera.",
  on: "Point the camera at the code on the label.",
  refused:
    "The camera is blocked. To turn it on, open the site settings beside the web address, allow the camera and try again. You can also type the tracking ID.",
  missing: "This device has no camera we can use here. Type the tracking ID instead.",
};

function ScanForm({ onFound }: { onFound: (trackingId: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  const onFoundRef = useRef(onFound);
  const [camera, setCamera] = useState<Camera>("off");
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string>();

  useEffect(() => {
    onFoundRef.current = onFound;
  }, [onFound]);

  const startCamera = useCallback(async () => {
    // Browsers hide the camera completely on pages that are not secure.
    if (!navigator.mediaDevices) return setCamera("missing");
    setCamera("starting");
    const { default: Scanner } = await import("qr-scanner");
    const video = videoRef.current;
    if (!video) return;
    scannerRef.current?.destroy();
    const scanner = new Scanner(
      video,
      ({ data }) => {
        const trackingId = trackingIdFrom(data);
        if (!trackingId) return setError("That code is not from a LogiSight label.");
        scanner.stop();
        onFoundRef.current(trackingId);
      },
      { returnDetailedScanResult: true, highlightScanRegion: true, onDecodeError: () => {} }
    );
    scannerRef.current = scanner;
    try {
      await scanner.start();
      if (scannerRef.current === scanner) setCamera("on");
    } catch {
      // The library hides why it failed, so ask the browser whether it was a refusal.
      const isMissing = !(await Scanner.hasCamera());
      if (scannerRef.current === scanner) setCamera(isMissing ? "missing" : "refused");
    }
  }, []);

  useEffect(() => {
    let isOpen = true;
    // Nothing to explain once it is allowed, so go straight to the camera. Some browsers cannot tell.
    navigator.permissions
      ?.query({ name: "camera" as PermissionName })
      .then(({ state }) => {
        if (isOpen && state === "granted") startCamera();
      })
      .catch(() => {});
    return () => {
      isOpen = false;
      scannerRef.current?.destroy();
      scannerRef.current = null;
    };
  }, [startCamera]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trackingId = trackingIdFrom(typed);
    if (trackingId) onFound(trackingId);
    else setError("Enter a tracking ID like LGS-7KQ2MX");
  }

  return (
    <>
      <div className={cn("overflow-hidden rounded-[16px] bg-navy", camera !== "on" && "hidden")}>
        <video ref={videoRef} muted playsInline className="aspect-square w-full object-cover" />
      </div>
      <DialogDescription role="status" className="text-base leading-relaxed">
        {HELP[camera]}
      </DialogDescription>
      {camera !== "on" && camera !== "missing" && (
        <Button size="xl" disabled={camera === "starting"} onClick={startCamera}>
          {camera === "refused" ? "Try the camera again" : "Open the camera"}
        </Button>
      )}
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3 border-t-2 border-muted pt-4">
        <Field
          id="scanTrackingId"
          label="Or type the tracking ID"
          placeholder="LGS-7KQ2MX"
          autoComplete="off"
          autoCapitalize="characters"
          value={typed}
          error={error}
          onChange={(event) => {
            setTyped(event.target.value);
            setError(undefined);
          }}
        />
        <Button type="submit" size="xl" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
          Find parcel
        </Button>
      </form>
    </>
  );
}

/** Reads the QR code on a parcel label with the camera, or takes the tracking ID typed in. */
export function ScanDialog({
  open,
  onOpenChange,
  onFound,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFound: (trackingId: string) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(LOOK_CLASS, "max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[22px] bg-card p-5 text-base")}
      >
        <DialogTitle className="pr-10 text-[28px] font-extrabold tracking-tight">Scan a parcel</DialogTitle>
        <ScanForm onFound={onFound} />
      </DialogContent>
    </Dialog>
  );
}
