import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import {
  callBackend,
  errorResponse,
  isFromThisApp,
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
} from "@/lib/server/backend";

const UNREACHABLE = "LogiSight is not reachable right now. Try again shortly.";

/** The signed-in user, or null. */
export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return Response.json({ user: null });

  const response = await callBackend("/auth/me", { token });
  if (!response) return errorResponse(502, UNREACHABLE);
  if (response.status === 401) {
    cookieStore.delete(SESSION_COOKIE);
    return Response.json({ user: null });
  }
  if (!response.ok) return errorResponse(502, UNREACHABLE);
  return Response.json({ user: await response.json() });
}

/** Signs in. The token goes into a cookie page scripts cannot read and is never returned. */
export async function POST(request: NextRequest) {
  if (!isFromThisApp(request)) return errorResponse(403, "Request refused");

  const response = await callBackend("/auth/login", { method: "POST", body: await request.text() });
  if (!response || response.status >= 500) return errorResponse(502, UNREACHABLE);
  if (!response.ok) return new Response(await response.text(), { status: response.status });

  const { token, expiresInSeconds, user } = await response.json();
  (await cookies()).set(SESSION_COOKIE, token, { ...SESSION_COOKIE_OPTIONS, maxAge: expiresInSeconds });
  return Response.json({ user });
}

export async function DELETE(request: NextRequest) {
  if (!isFromThisApp(request)) return errorResponse(403, "Request refused");
  (await cookies()).delete(SESSION_COOKIE);
  return new Response(null, { status: 204 });
}
