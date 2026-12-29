import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { callBackend, errorResponse, isFromThisApp, SESSION_COOKIE, visitorAddress } from "@/lib/server/backend";
import { isPublicPath, toBackendPath } from "@/lib/server/proxy-path";

async function forward(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  if (!isFromThisApp(request)) return errorResponse(403, "Request refused");

  const path = toBackendPath((await params).path);
  if (!path) return errorResponse(404, "Not found");

  const cookieStore = await cookies();
  const response = await callBackend(path + request.nextUrl.search, {
    method: request.method,
    token: isPublicPath(path) ? undefined : cookieStore.get(SESSION_COOKIE)?.value,
    visitorAddress: visitorAddress(request),
    body: request.method === "GET" ? undefined : await request.text(),
  });
  if (!response) return errorResponse(502, "LogiSight is not reachable right now. Try again shortly.");

  if (response.status === 401) cookieStore.delete(SESSION_COOKIE);
  if (response.status >= 500 && response.status !== 502) {
    // The API's own error page can carry internals, so it stays on the server.
    console.error(`LogiSight API answered ${response.status} to ${request.method} ${path}`);
    return errorResponse(response.status, "Something went wrong. Try again shortly.");
  }

  return new Response(response.status === 204 ? null : await response.text(), {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json",
      "Cache-Control": "no-store",
    },
  });
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
