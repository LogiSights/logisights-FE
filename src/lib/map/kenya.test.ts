import { describe, expect, it } from "vitest";
import type { City } from "@/types/models";
import { CITY_POINTS, MAP_SIZE, mapView, roadBetween } from "./kenya";

const CITIES = Object.keys(CITY_POINTS) as City[];

const start = (city: City) => `M${CITY_POINTS[city].x} ${CITY_POINTS[city].y} `;
const end = (city: City) => ` ${CITY_POINTS[city].x} ${CITY_POINTS[city].y}`;

describe("roadBetween", () => {
  it.each(CITIES.flatMap((from) => CITIES.filter((to) => to !== from).map((to) => [from, to] as const)))(
    "runs from %s to %s in one line",
    (from, to) => {
      const road = roadBetween(from, to)!;
      expect(road.startsWith(start(from))).toBe(true);
      expect(road.endsWith(end(to))).toBe(true);
      expect(road).toMatch(/^M\d+ \d+( \d+ \d+)+$/);
    }
  );

  it("goes through Nairobi between Kisumu and Mombasa", () => {
    expect(roadBetween("KISUMU", "MOMBASA")).toContain(end("NAIROBI"));
  });

  it("has no road inside a city", () => {
    expect(roadBetween("KISUMU", "KISUMU")).toBeNull();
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
