import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { collectPayment, payForParcel, PAYMENT_WAIT_MS } from "./payment";

const fetchMock = vi.fn<typeof fetch>();
const payment = (status: string) => Response.json({ id: "pay1", status });

describe("payForParcel", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it("waits through a dropped connection until M-Pesa answers", async () => {
    fetchMock
      .mockResolvedValueOnce(payment("PENDING"))
      .mockResolvedValueOnce(payment("PENDING"))
      .mockRejectedValueOnce(new TypeError("offline"))
      .mockResolvedValueOnce(payment("SUCCESS"));
    const result = payForParcel("p1", "254712345678");
    await vi.advanceTimersByTimeAsync(6_000);
    await expect(result).resolves.toBe("SUCCESS");
    expect(fetchMock.mock.lastCall?.[0]).toBe("/api/backend/payments/mpesa/pay1");
  });

  it("gives up waiting without calling it a failure", async () => {
    fetchMock.mockImplementation(async () => payment("PENDING"));
    const result = payForParcel("p1", "254712345678");
    await vi.advanceTimersByTimeAsync(PAYMENT_WAIT_MS + 2_000);
    await expect(result).resolves.toBe("PENDING");
  });

  it("stops asking when the page closes", async () => {
    fetchMock.mockImplementation(async () => payment("PENDING"));
    const controller = new AbortController();
    const result = payForParcel("p1", "254712345678", controller.signal);
    await vi.advanceTimersByTimeAsync(1_000);
    controller.abort();
    await vi.advanceTimersByTimeAsync(10_000);
    await expect(result).resolves.toBe("PENDING");
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("asks a recipient to pay on delivery", async () => {
    fetchMock.mockImplementation(async () => payment("SUCCESS"));
    const result = collectPayment("LGS-1", "254712345678");
    await vi.advanceTimersByTimeAsync(2_000);
    await expect(result).resolves.toBe("SUCCESS");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/backend/payments/mpesa/collect");
    expect(init?.body).toBe(JSON.stringify({ trackingId: "LGS-1", phone: "254712345678" }));
  });

  it("passes on a refusal", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ message: "Already paid" }, { status: 409 }));
    await expect(payForParcel("p1", "254712345678")).rejects.toThrow("Already paid");
    fetchMock
      .mockResolvedValueOnce(payment("PENDING"))
      .mockResolvedValueOnce(Response.json({ message: "Gone" }, { status: 404 }));
    const lost = expect(payForParcel("p1", "254712345678")).rejects.toThrow("Gone");
    await vi.advanceTimersByTimeAsync(2_000);
    await lost;
  });
});
