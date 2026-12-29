import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import { pinFailure } from "./delivery-pin";

const now = new Date(2026, 11, 29, 10, 11);

describe("pinFailure", () => {
  it("keeps the number of tries left", () => {
    expect(pinFailure(new ApiError(400, "Wrong PIN. 4 tries left"))).toEqual({
      kind: "wrong",
      triesLeft: "4 tries left",
    });
  });

  it("works out when a locked parcel opens again", () => {
    const locked = new ApiError(429, "Too many wrong PINs. Try again in 1 minute");
    expect(pinFailure(locked, now)).toEqual({ kind: "locked", until: new Date(2026, 11, 29, 10, 12) });
    expect(pinFailure(new ApiError(429, "Slow down"), now)).toEqual({
      kind: "locked",
      until: new Date(2026, 11, 29, 10, 26),
    });
  });

  it("does not call other problems a wrong PIN", () => {
    const moved = new ApiError(409, "This parcel is already delivered");
    expect(pinFailure(moved)).toEqual({ kind: "other", message: "This parcel is already delivered" });
    expect(pinFailure(new Error("bug"))).toMatchObject({ kind: "other" });
  });
});
