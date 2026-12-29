// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { REQUEST_HEADER } from "@/lib/api/request-header";
import { DELETE, GET as getSession, POST as signIn } from "@/app/api/session/route";
import { GET as proxyGet, POST as proxyPost } from "@/app/api/backend/[...path]/route";
import { toBackendPath } from "./proxy-path";

const jar = vi.hoisted(() => new Map<string, string>());
const setCookie = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (name: string, value: string, options: unknown) => {
      jar.set(name, value);
      setCookie(name, value, options);
    },
    delete: (name: string) => jar.delete(name),
  }),
}));

const fetchMock = vi.fn<typeof fetch>();
const COOKIE = "logisight_session";

function request(path: string, init: { method?: string; body?: string; ownPage?: boolean } = {}) {
  const { ownPage = true, ...rest } = init;
  return new NextRequest(`http://localhost:3000${path}`, {
    ...rest,
    headers: ownPage ? { [REQUEST_HEADER]: "1" } : {},
  });
}
const params = (...path: string[]) => ({ params: Promise.resolve({ path }) });

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
  setCookie.mockReset();
  jar.clear();
});

describe("toBackendPath", () => {
  it("forwards the areas the app uses", () => {
    expect(toBackendPath(["parcels", "LGS-1", "history"])).toBe("/parcels/LGS-1/history");
    expect(toBackendPath(["payments", "mpesa", "stk-push"])).toBe("/payments/mpesa/stk-push");
    expect(toBackendPath(["auth", "register"])).toBe("/auth/register");
  });

  it("forwards public tracking and prices and nothing else that is public", () => {
    expect(toBackendPath(["public", "prices"])).toBe("/public/prices");
    expect(toBackendPath(["public", "track", "LGS-1"])).toBe("/public/track/LGS-1");
    expect(toBackendPath(["public", "track"])).toBeNull();
    expect(toBackendPath(["public", "other"])).toBeNull();
  });

  it("refuses the token, the M-Pesa callback, internals and path tricks", () => {
    expect(toBackendPath(["auth", "login"])).toBeNull();
    expect(toBackendPath(["payments", "mpesa", "callback", "x"])).toBeNull();
    expect(toBackendPath(["q", "health"])).toBeNull();
    expect(toBackendPath(["parcels", "..", "q"])).toBeNull();
    expect(toBackendPath(["parcels", "../q"])).toBe("/parcels/..%2Fq");
  });
});

describe("session route", () => {
  it("keeps the token in an httpOnly cookie and out of the reply", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ token: "jwt", expiresInSeconds: 60, user: { id: "u1" } }));
    const response = await signIn(request("/api/session", { method: "POST", body: "{}" }));
    expect(await response.text()).toBe('{"user":{"id":"u1"}}');
    expect(setCookie).toHaveBeenCalledWith(COOKIE, "jwt", expect.objectContaining({ httpOnly: true, maxAge: 60 }));
  });

  it("passes on a refusal without a cookie", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ message: "Invalid" }, { status: 401 }));
    const response = await signIn(request("/api/session", { method: "POST", body: "{}" }));
    expect(response.status).toBe(401);
    expect(jar.size).toBe(0);
  });

  it("refuses to sign in or out for another site", async () => {
    jar.set(COOKIE, "jwt");
    expect((await signIn(request("/api/session", { method: "POST", ownPage: false }))).status).toBe(403);
    expect((await DELETE(request("/api/session", { method: "DELETE", ownPage: false }))).status).toBe(403);
    expect(jar.has(COOKIE)).toBe(true);
    expect((await DELETE(request("/api/session", { method: "DELETE" }))).status).toBe(204);
    expect(jar.has(COOKIE)).toBe(false);
  });

  it("reads the session, dropping it only when the API rejects it", async () => {
    expect(await (await getSession()).json()).toEqual({ user: null });
    jar.set(COOKIE, "jwt");
    fetchMock.mockResolvedValueOnce(Response.json({ id: "u1" }));
    expect(await (await getSession()).json()).toEqual({ user: { id: "u1" } });
    fetchMock.mockRejectedValueOnce(new Error("refused"));
    expect((await getSession()).status).toBe(502);
    fetchMock.mockResolvedValueOnce(new Response("", { status: 503 }));
    expect((await getSession()).status).toBe(502);
    expect(jar.has(COOKIE)).toBe(true);
    fetchMock.mockResolvedValueOnce(new Response("", { status: 401 }));
    expect(await (await getSession()).json()).toEqual({ user: null });
    expect(jar.has(COOKIE)).toBe(false);
  });
});

describe("API proxy", () => {
  it("adds the session and keeps the query", async () => {
    jar.set(COOKIE, "jwt");
    fetchMock.mockResolvedValueOnce(Response.json([]));
    await proxyGet(request("/api/backend/admin/parcels?page=1"), params("admin", "parcels"));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8080/admin/parcels?page=1");
    expect((init?.headers as Headers).get("Authorization")).toBe("Bearer jwt");
  });

  it("tracks in public without the session, passing on the address the nearest proxy saw", async () => {
    jar.set(COOKIE, "old");
    fetchMock.mockResolvedValueOnce(Response.json({}));
    const lookup = request("/api/backend/public/track/LGS-1");
    lookup.headers.set("x-forwarded-for", "1.1.1.1, 196.201.1.2");
    await proxyGet(lookup, params("public", "track", "LGS-1"));
    const headers = fetchMock.mock.calls[0][1]?.headers as Headers;
    expect(headers.has("Authorization")).toBe(false);
    expect(headers.get("X-Forwarded-For")).toBe("196.201.1.2");
  });

  it("refuses other sites and unknown paths without calling the API", async () => {
    const other = request("/api/backend/parcels", { method: "POST", body: "{}", ownPage: false });
    expect((await proxyPost(other, params("parcels"))).status).toBe(403);
    expect((await proxyGet(request("/api/backend/q/health"), params("q", "health"))).status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("hides server errors and reports an unreachable API", async () => {
    fetchMock.mockResolvedValueOnce(new Response("stack trace", { status: 500 }));
    const failed = await proxyGet(request("/api/backend/parcels"), params("parcels"));
    expect(failed.status).toBe(500);
    expect(await failed.text()).not.toContain("stack trace");
    fetchMock.mockRejectedValueOnce(new Error("refused"));
    expect((await proxyGet(request("/api/backend/parcels"), params("parcels"))).status).toBe(502);
  });

  it("clears a session the API no longer accepts", async () => {
    jar.set(COOKIE, "old");
    fetchMock.mockResolvedValueOnce(new Response("", { status: 401 }));
    const post = request("/api/backend/parcels", { method: "POST", body: "{}" });
    expect((await proxyPost(post, params("parcels"))).status).toBe(401);
    expect(jar.has(COOKIE)).toBe(false);
  });
});
