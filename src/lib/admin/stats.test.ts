import { expect, it } from "vitest";
import { fillTrend, groupStatuses } from "./stats";

it("fills the days without deliveries, across a month end", () => {
  const today = new Date(2026, 2, 1, 23, 30);
  expect(fillTrend([{ day: "2026-02-28", deliveries: 4 }], 3, today)).toEqual([
    { day: "2026-02-27", deliveries: 0 },
    { day: "2026-02-28", deliveries: 4 },
    { day: "2026-03-01", deliveries: 0 },
  ]);
});

it("counts every status in one group", () => {
  const groups = groupStatuses([
    { status: "PENDING", count: 1 },
    { status: "COLLECTED", count: 2 },
    { status: "IN_TRANSIT", count: 3 },
    { status: "OUT_FOR_DELIVERY", count: 4 },
    { status: "READY_FOR_PICKUP", count: 5 },
    { status: "DELIVERED", count: 6 },
    { status: "FAILED", count: 7 },
  ]);
  expect(groups.map(({ value }) => value)).toEqual([1, 9, 5, 6, 7]);
});
