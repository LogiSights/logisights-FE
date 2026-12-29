/** Finds the tracking ID in typed text or in the link behind one of our QR codes. */
export function trackingIdFrom(text: string): string | null {
  const match = /(?:^|\/track\/)(LGS-[A-Z0-9]{4,12})\/?$/i.exec(text.trim());
  return match ? match[1].toUpperCase() : null;
}

export function trackingPath(trackingId: string): string {
  return `/track/${encodeURIComponent(trackingId)}`;
}
