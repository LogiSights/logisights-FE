import { describe, expect, it } from "vitest";
import { trackingIdFrom, trackingPath } from "./tracking-id";

describe("trackingIdFrom", () => {
  it("reads typed IDs and our own links", () => {
    expect(trackingIdFrom(" lgs-7kq2mx ")).toBe("LGS-7KQ2MX");
    expect(trackingIdFrom(`https://logisight.example${trackingPath("LGS-7KQ2MX")}`)).toBe("LGS-7KQ2MX");
  });

  it("ignores other codes", () => {
    expect(trackingIdFrom("https://example.com/menu")).toBeNull();
    expect(trackingIdFrom("LGS-")).toBeNull();
    expect(trackingIdFrom("WIFI:S:shop;P:LGS-7KQ2MX;;")).toBeNull();
  });
});
