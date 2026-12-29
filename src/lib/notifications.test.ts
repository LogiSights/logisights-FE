import { describe, expect, it } from "vitest";
import { subDays } from "date-fns";
import { describeWhen, newArrivals } from "./notifications";
import type { Notification } from "@/types/models";

const item = (id: string, createdAt: string, read = false): Notification => ({
  id,
  type: "UPDATE",
  title: id,
  body: null,
  link: "/sender",
  read,
  createdAt,
});

describe("describeWhen", () => {
  it("names today and yesterday, and dates the rest", () => {
    expect(describeWhen(new Date().toISOString())).toMatch(/^Today at \d\d:\d\d$/);
    expect(describeWhen(subDays(new Date(), 1).toISOString())).toMatch(/^Yesterday at/);
    expect(describeWhen("2026-01-05T10:00:00Z")).toBe("5 Jan");
  });
});

describe("newArrivals", () => {
  const first = item("a", "2026-12-29T10:00:00Z");
  const second = item("b", "2026-12-29T10:01:00Z");
  const third = item("c", "2026-12-29T10:02:00Z");

  it("announces nothing on the first load", () => {
    expect(newArrivals(null, { unread: 1, items: [first] })).toEqual([]);
  });

  it("finds unread newcomers, oldest first", () => {
    const next = { unread: 3, items: [third, second, first] };
    expect(newArrivals({ unread: 1, items: [first] }, next)).toEqual([second, third]);
    expect(newArrivals({ unread: 0, items: [] }, { unread: 1, items: [first] })).toEqual([first]);
  });

  it("skips read ones, and old ones that move up when newer ones go", () => {
    const next = { unread: 1, items: [{ ...third, read: true }, second, first] };
    expect(newArrivals({ unread: 1, items: [second] }, next)).toEqual([]);
  });
});
