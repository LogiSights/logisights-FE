/** The page to go back to, or null when it could lead to another website. */
export function safeReturnUrl(value: string | null): string | null {
  const isSafe = !!value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\");
  return isSafe ? value : null;
}

export function withReturnUrl(path: string, returnUrl: string | null): string {
  return returnUrl ? `${path}?returnUrl=${encodeURIComponent(returnUrl)}` : path;
}
