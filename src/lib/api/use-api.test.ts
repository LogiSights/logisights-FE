import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useApi } from "./use-api";

const fetchMock = vi.fn<typeof fetch>();

describe("useApi", () => {
  beforeEach(() => vi.stubGlobal("fetch", fetchMock));
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it("loads, then keeps the last good data when a reload fails", async () => {
    fetchMock.mockResolvedValueOnce(Response.json(["a"]));
    const { result } = renderHook(() => useApi<string[]>("/parcels"));
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.data).toEqual(["a"]));

    fetchMock.mockResolvedValueOnce(Response.json({ message: "Down" }, { status: 502 }));
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.error).toBe("Down"));
    expect(result.current.data).toEqual(["a"]);
  });

  it("does not show one path's data for another", async () => {
    fetchMock.mockResolvedValueOnce(Response.json("first"));
    const { result, rerender } = renderHook(({ path }) => useApi<string>(path), {
      initialProps: { path: "/a" as string | null },
    });
    await waitFor(() => expect(result.current.data).toBe("first"));
    fetchMock.mockResolvedValueOnce(Response.json({ message: "No" }, { status: 404 }));
    rerender({ path: "/b" });
    expect(result.current).toMatchObject({ data: undefined, isLoading: true });
    await waitFor(() => expect(result.current.error).toBe("No"));
    expect(result.current.data).toBeUndefined();
    rerender({ path: null });
    expect(result.current.isLoading).toBe(false);
  });

  it("refreshes on an interval while the page is visible", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(async () => Response.json(1));
    const { unmount } = renderHook(() => useApi<number>("/n", 1_000));
    await act(() => vi.advanceTimersByTimeAsync(2_500));
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    await act(() => vi.advanceTimersByTimeAsync(2_000));
    expect(fetchMock).toHaveBeenCalledTimes(3);
    hidden.mockRestore();
    unmount();
    await vi.advanceTimersByTimeAsync(3_000);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
