import { CITIES, CITY_LABELS } from "@/lib/labels";
import {
  ALL_ROADS,
  CITY_POINTS,
  MAP_SIZE,
  WIDE_MAP,
  mapView,
  roadBetween,
  townsBetween,
  type Padding,
} from "@/lib/map/kenya";
import { cn } from "@/lib/utils";
import type { City } from "@/types/models";

const DARK = "#07301F";
const YELLOW = "#FFC629";
const LABEL_OFFSET: Record<City, { x: number; y: number; anchor: "start" | "middle" | "end" }> = {
  KISUMU: { x: 0, y: -18, anchor: "middle" },
  NAIROBI: { x: 16, y: -8, anchor: "start" },
  MOMBASA: { x: -18, y: 7, anchor: "end" },
  NAKURU: { x: 0, y: -18, anchor: "middle" },
  ELDORET: { x: 0, y: -18, anchor: "middle" },
  THIKA: { x: 16, y: -2, anchor: "start" },
  NAIVASHA: { x: -16, y: 16, anchor: "end" },
  MACHAKOS: { x: 16, y: 10, anchor: "start" },
  MALINDI: { x: -18, y: 0, anchor: "end" },
};

/** Closer than this, two labels would sit on top of each other. */
const LABEL_SPACE = 120;
/** Map units per pixel. Any less and the photo turns blurry, so nearby towns get more of their surroundings. */
const CLOSEST_ZOOM = 0.75;

const distance = (a: City, b: City) =>
  Math.hypot(CITY_POINTS[a].x - CITY_POINTS[b].x, CITY_POINTS[a].y - CITY_POINTS[b].y);

function zoomedOut(view: ReturnType<typeof mapView>, size: { width: number; height: number }) {
  const extra = CLOSEST_ZOOM / Math.max(view.width / size.width, view.height / size.height);
  if (extra <= 1) return view;
  const [width, height] = [view.width * extra, view.height * extra];
  return { x: view.x - (width - view.width) / 2, y: view.y - (height - view.height) / 2, width, height };
}

/**
 * A satellite photo with the real road between two cities. It shows the route, never a live position.
 * `size` is roughly how large it appears, in pixels, so lines and labels keep a readable size.
 */
export function RouteMap({
  from,
  to,
  size,
  padding,
  className,
  isLineActive = true,
  marker,
  hasLabels = true,
  isWide = false,
  isDrawn = false,
  hasVan = false,
  hasNetwork = false,
  align = "xMidYMid",
}: {
  from: City;
  to: City;
  size: { width: number; height: number };
  /** Space around the cities in map units, to keep them clear of text on top. */
  padding?: Padding;
  className?: string;
  /** Yellow when true, white when the parcel has not set off. */
  isLineActive?: boolean;
  /** The city where the parcel is, when it is in one. */
  marker?: City;
  hasLabels?: boolean;
  /** Uses the photo that reaches far enough for the full width of a window. */
  isWide?: boolean;
  /** Leaves the line for DrawnRouteMap to draw in. */
  isDrawn?: boolean;
  /** A dot at the end of the line. Only for showing how it works, never for a real parcel. */
  hasVan?: boolean;
  /** Shows every town and road, so the map stays still while the route changes. */
  hasNetwork?: boolean;
  align?: "xMidYMid" | "xMaxYMid" | "xMidYMin";
}) {
  const towns = townsBetween(from, to);
  const view = zoomedOut(mapView(hasNetwork ? CITIES : towns, padding), size);
  const road = roadBetween(from, to);
  const unit = Math.max(view.width / size.width, view.height / size.height);
  const passed = towns.filter((town) => town === "NAIROBI" && Math.min(distance(town, from), distance(town, to)) > LABEL_SPACE);
  const named = [...new Set([from, ...passed, to])];

  return (
    <div aria-hidden="true" className={cn("overflow-hidden bg-[#0D4F3E]", className)}>
      <svg
        viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
        preserveAspectRatio={`${align} meet`}
        className="size-full overflow-visible"
      >
        {isWide ? (
          <image href="/maps/kenya-wide.webp" {...WIDE_MAP} preserveAspectRatio="none" />
        ) : (
          <image href="/maps/kenya.webp" {...MAP_SIZE} preserveAspectRatio="none" />
        )}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {hasNetwork && <path d={ALL_ROADS} stroke={DARK} strokeWidth={8 * unit} />}
          {hasNetwork && <path d={ALL_ROADS} stroke="#FFFFFF" strokeWidth={2.5 * unit} />}
          {road && <path d={road} stroke={DARK} strokeWidth={11 * unit} />}
          {road && (
            <path
              d={road}
              pathLength={isDrawn ? 1 : undefined}
              // Hidden until it is drawn in. People who ask for less motion see it at once.
              className={isDrawn ? "route-line [stroke-dasharray:1] motion-safe:[stroke-dashoffset:1]" : undefined}
              stroke={isLineActive ? YELLOW : "#FFFFFF"}
              strokeWidth={(isLineActive ? 6 : 4) * unit}
            />
          )}
        </g>
        {hasNetwork &&
          CITIES.map((town) => (
            <circle
              key={town}
              cx={CITY_POINTS[town].x}
              cy={CITY_POINTS[town].y}
              r={5 * unit}
              fill="#FFFFFF"
              stroke={DARK}
              strokeWidth={3 * unit}
            />
          ))}
        {named.map((city) => {
          const { x, y } = CITY_POINTS[city];
          const label = LABEL_OFFSET[city];
          const isHere = marker === city;
          return (
            <g key={city}>
              <circle
                cx={x}
                cy={y}
                r={(isHere ? 13 : 8) * unit}
                fill={isHere ? YELLOW : DARK}
                stroke={isHere ? DARK : "#FFFFFF"}
                strokeWidth={(isHere ? 6 : 4) * unit}
              />
              {hasLabels && (
                <text
                  x={x + label.x * unit}
                  y={y + label.y * unit}
                  textAnchor={label.anchor}
                  fontSize={18 * unit}
                  strokeWidth={4.5 * unit}
                  className="fill-white stroke-[#07301F] font-heading font-bold [paint-order:stroke]"
                  strokeLinejoin="round"
                >
                  {CITY_LABELS[city]}
                </text>
              )}
            </g>
          );
        })}
        {hasVan && (
          <circle
            className="route-van"
            cx={CITY_POINTS[to].x}
            cy={CITY_POINTS[to].y}
            r={12 * unit}
            fill={YELLOW}
            stroke={DARK}
            strokeWidth={6 * unit}
          />
        )}
      </svg>
    </div>
  );
}

/** The imagery licence (CC BY 4.0) and OpenStreetMap both ask for this credit wherever the map shows. */
export function MapCredit({ className }: { className?: string }) {
  return (
    <p className={cn("rounded-md bg-[#07301F]/80 px-2 py-0.5 text-[11px] leading-snug text-white", className)}>
      <a href="https://cloudless.eox.at" className="hover:underline">
        EOxCloudless
      </a>
      , Copernicus 2016,{" "}
      <a href="https://www.openstreetmap.org/copyright" className="hover:underline">
        OpenStreetMap
      </a>
    </p>
  );
}
