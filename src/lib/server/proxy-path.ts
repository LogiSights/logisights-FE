/** API areas the browser may reach. Login is missing on purpose: it returns the raw token. */
const ALLOWED = [
  /^auth\/(register|verify-email|forgot-password|reset-password)$/,
  /^parcels(\/|$)/,
  /^pickup(\/|$)/,
  /^pickup-points$/,
  /^driver\//,
  /^admin\//,
  /^payments\/mpesa\/(?!callback(\/|$))/,
];

/** Turns the caught route segments into an API path, or null when it is not one we forward. */
export function toBackendPath(segments: string[]): string | null {
  if (segments.some((segment) => segment === "" || segment === "." || segment === "..")) return null;
  const path = segments.map(encodeURIComponent).join("/");
  return ALLOWED.some((pattern) => pattern.test(path)) ? `/${path}` : null;
}
