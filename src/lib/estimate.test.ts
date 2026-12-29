import { describe, expect, it } from "vitest";
import { describeEstimate } from "./estimate";

const window = (estimatedFrom: string | null, estimatedTo: string | null) => ({ estimatedFrom, estimatedTo });
const now = new Date(2026, 11, 29, 9);
const at = (day: number, hour: number) => new Date(2026, 11, day, hour, 30).toISOString();

describe("describeEstimate", () => {
  it("names one day once and two days in full", () => {
    expect(describeEstimate(window(at(30, 8), at(30, 12)), now)).toBe(
      "Wednesday 30 December, between 08:30 and 12:30"
    );
    expect(describeEstimate(window(at(30, 20), at(31, 6)), now)).toBe(
      "between Wednesday 30 December, 20:30 and Thursday 31 December, 06:30"
    );
  });

  it("says nothing without an estimate or after it has passed", () => {
    expect(describeEstimate(window(null, null), now)).toBeNull();
    expect(describeEstimate(window(at(28, 8), at(28, 12)), now)).toBeNull();
  });
});
