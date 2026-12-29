import type { NextRequest } from "next/server";
import { REQUEST_HEADER } from "@/lib/api/request-header";

export const SESSION_COOKIE = "logisight_session";

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

const TIMEOUT_MS = 20_000;

export function errorResponse(status: number, message: string): Response {
  return Response.json({ status, message }, { status });
}

/**
 * Browsers will not let another site add a custom header without asking this one first,
 * so requiring it stops other sites from acting with a visitor's session.
 */
export function isFromThisApp(request: NextRequest): boolean {
  return request.headers.get(REQUEST_HEADER) === "1";
}

/**
 * The visitor's address, which the API uses to limit how often one visitor can look up parcels.
 * Only the last entry counts: the nearest proxy added it, while a visitor can make up the others.
 */
export function visitorAddress(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || undefined;
}

/** Calls the LogiSight API. Returns null when it cannot be reached. */
export async function callBackend(
  path: string,
  {
    method = "GET",
    token,
    body,
    visitorAddress,
  }: { method?: string; token?: string; body?: string; visitorAddress?: string } = {}
): Promise<Response | null> {
  const baseUrl = process.env.API_BASE_URL ?? "http://localhost:8080";
  const headers = new Headers({ Accept: "application/json" });
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (visitorAddress) headers.set("X-Forwarded-For", visitorAddress);
  if (body) headers.set("Content-Type", "application/json");
  try {
    return await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body || undefined,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    console.error(`LogiSight API did not answer ${method} ${path.split("?")[0]}`, error);
    return null;
  }
}
