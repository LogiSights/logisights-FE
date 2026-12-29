import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, ApiError, errorMessage, messageFrom, SESSION_ENDED_EVENT } from "./client";
import { REQUEST_HEADER } from "./request-header";

const fetchMock = vi.fn<typeof fetch>();

describe("api", () => {
  beforeEach(() => vi.stubGlobal("fetch", fetchMock));
  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it("goes through this app's server with the request header", async () => {
    fetchMock.mockResolvedValueOnce(Response.json([1]));
    await expect(api("/parcels")).resolves.toEqual([1]);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/backend/parcels");
    expect(init?.headers).toEqual({ [REQUEST_HEADER]: "1" });
  });

  it("announces the end of the session on a 401 only", async () => {
    const ended = vi.fn();
    window.addEventListener(SESSION_ENDED_EVENT, ended);
    fetchMock.mockResolvedValueOnce(Response.json({ message: "no" }, { status: 403 }));
    await expect(api("/admin/users")).rejects.toMatchObject({ status: 403, message: "no" });
    expect(ended).not.toHaveBeenCalled();
    fetchMock.mockResolvedValueOnce(new Response("", { status: 401 }));
    await expect(api("/parcels")).rejects.toBeInstanceOf(ApiError);
    expect(ended).toHaveBeenCalledOnce();
    window.removeEventListener(SESSION_ENDED_EVENT, ended);
  });

  it("explains being offline and survives a reply that is not JSON", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(api("/parcels")).rejects.toThrow(/offline/);
    fetchMock.mockResolvedValueOnce(new Response("<html>", { status: 500 }));
    await expect(api("/parcels")).rejects.toThrow(/went wrong/);
  });
});

describe("messageFrom", () => {
  it("reads field validation errors", () => {
    expect(messageFrom({ violations: [{ message: "A" }, { message: "B" }] })).toBe("A. B");
  });

  it("falls back when there is nothing to show", () => {
    expect(messageFrom({ violations: [] })).toMatch(/went wrong/);
    expect(messageFrom(null)).toMatch(/went wrong/);
    expect(errorMessage(new Error("internal detail"))).toMatch(/went wrong/);
    expect(errorMessage(new ApiError(409, "Already paid"))).toBe("Already paid");
  });
});
