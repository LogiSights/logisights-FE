import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { SESSION_ENDED_EVENT } from "@/lib/api/client";
import { AuthProvider, useAuth } from "./auth-context";

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;
const jane = { id: "u1", name: "Jane", email: "jane@example.com", role: "DRIVER" };
const fetchMock = vi.fn<typeof fetch>();

const reply = (body: unknown, status = 200) =>
  new Response(body === null ? null : JSON.stringify(body), { status });

async function renderSignedInAs(user: typeof jane | null) {
  fetchMock.mockResolvedValueOnce(reply({ user }));
  const { result } = renderHook(() => useAuth(), { wrapper });
  await waitFor(() => expect(result.current.isHydrated).toBe(true));
  return result;
}

describe("useAuth", () => {
  beforeEach(() => vi.stubGlobal("fetch", fetchMock));
  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it("throws when used outside an AuthProvider", () => {
    expect(() => renderHook(() => useAuth())).toThrow(/AuthProvider/);
  });

  it("restores the session from the server", async () => {
    const result = await renderSignedInAs(jane);
    expect(result.current.user).toEqual(jane);
  });

  it("signs in with the password", async () => {
    const result = await renderSignedInAs(null);
    fetchMock.mockResolvedValueOnce(reply({ user: jane }));
    await act(() => result.current.login("jane@example.com", "secret"));
    expect(result.current.user).toEqual(jane);
    expect(fetchMock.mock.lastCall?.[1]?.body).toBe('{"email":"jane@example.com","password":"secret"}');
  });

  it("stays signed out and passes on the reason when sign in fails", async () => {
    const result = await renderSignedInAs(null);
    fetchMock.mockResolvedValueOnce(reply({ message: "Invalid email or password" }, 401));
    await expect(result.current.login("jane@example.com", "wrong")).rejects.toThrow("Invalid email or password");
    expect(result.current.user).toBeNull();
  });

  it("does not sign in an account that has to be approved first", async () => {
    const result = await renderSignedInAs(null);
    fetchMock.mockResolvedValueOnce(reply({ ...jane, status: "PENDING" }, 201));
    await act(() =>
      result.current.register({
        fullName: "Jane",
        email: "jane@example.com",
        phone: "0712 345 678",
        password: "password123",
        confirmPassword: "password123",
        role: "DRIVER",
        baseCity: "KISUMU",
      })
    );
    expect(result.current.user).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse(String(fetchMock.mock.lastCall?.[1]?.body))).toMatchObject({ baseCity: "KISUMU" });
  });

  it("registers with a normalized phone number, then signs in", async () => {
    const result = await renderSignedInAs(null);
    fetchMock.mockResolvedValueOnce(reply(jane, 201)).mockResolvedValueOnce(reply({ user: jane }));
    await act(() =>
      result.current.register({
        fullName: "Jane",
        email: "jane@example.com",
        phone: "0712 345 678",
        password: "password123",
        confirmPassword: "password123",
        role: "DRIVER",
      })
    );
    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toBe("/api/backend/auth/register");
    expect(JSON.parse(init?.body as string)).toMatchObject({ name: "Jane", phone: "254712345678" });
    expect(result.current.user).toEqual(jane);
  });

  it("signs out", async () => {
    const result = await renderSignedInAs(jane);
    fetchMock.mockResolvedValueOnce(reply(null, 204));
    await act(() => result.current.logout());
    expect(result.current.user).toBeNull();
  });

  it("signs out when the API ends the session", async () => {
    const result = await renderSignedInAs(jane);
    act(() => void window.dispatchEvent(new Event(SESSION_ENDED_EVENT)));
    expect(result.current.user).toBeNull();
  });

  it("reports an unreachable server and can try again", async () => {
    fetchMock.mockResolvedValueOnce(reply({ message: "down" }, 502)).mockResolvedValueOnce(reply({ user: jane }));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isUnreachable).toBe(true));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.user).toEqual(jane));
    expect(result.current.isUnreachable).toBe(false);
  });
});
