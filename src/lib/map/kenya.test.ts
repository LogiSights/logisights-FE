import { describe, expect, it } from "vitest";
import type { City } from "@/types/models";
import { CITY_POINTS, MAP_SIZE, mapView, roadsBetween } from "./kenya";

const CITIES = Object.keys(CITY_POINTS) as City[];

describe("roadsBetween", () => {
  it("goes through Nairobi between Kisumu and Mombasa, in either direction", () => {
    expect(roadsBetween("KISUMU", "MOMBASA")).toHaveLength(2);
    expect(roadsBetween("MOMBASA", "KISUMU")).toEqual(roadsBetween("KISUMU", "MOMBASA"));
  });

  it("uses one road from Nairobi and none inside a city", () => {
    expect(roadsBetween("NAIROBI", "KISUMU")).toHaveLength(1);
    expect(roadsBetween("NAIROBI", "MOMBASA")).toHaveLength(1);
    expect(roadsBetween("KISUMU", "KISUMU")).toEqual([]);
  });

  it("starts and ends each road on its city", () => {
    const [road] = roadsBetween("NAIROBI", "MOMBASA");
    expect(road.startsWith(`M${CITY_POINTS.NAIROBI.x} ${CITY_POINTS.NAIROBI.y} `)).toBe(true);
    expect(road.endsWith(` ${CITY_POINTS.MOMBASA.x} ${CITY_POINTS.MOMBASA.y}`)).toBe(true);
  });
});

describe("mapView", () => {
  it.each(CITIES.flatMap((from) => CITIES.map((to) => [from, to] as const)))(
    "keeps %s and %s inside the view and the photo",
    (from, to) => {
      const view = mapView(from, to);
      for (const { x, y } of [CITY_POINTS[from], CITY_POINTS[to]]) {
        expect(x).toBeGreaterThan(view.x);
        expect(x).toBeLessThan(view.x + view.width);
        expect(y).toBeGreaterThan(view.y);
        expect(y).toBeLessThan(view.y + view.height);
      }
      expect(view.x).toBeGreaterThanOrEqual(0);
      expect(view.x + view.width).toBeLessThanOrEqual(MAP_SIZE.width);
      expect(view.y + view.height).toBeLessThanOrEqual(MAP_SIZE.height);
    }
  );
});
