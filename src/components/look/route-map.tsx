import { CITY_LABELS } from "@/lib/labels";
import { CITY_POINTS, MAP_SIZE, WIDE_MAP, mapView, roadBetween, type Padding } from "@/lib/map/kenya";
import { cn } from "@/lib/utils";
import type { City } from "@/types/models";

const DARK = "#07301F";
const YELLOW = "#FFC629";
const LABEL_OFFSET: Record<City, { x: number; y: number; anchor: "start" | "middle" | "end" }> = {
  KISUMU: { x: 0, y: -18, anchor: "middle" },
  NAIROBI: { x: 16, y: -8, anchor: "start" },
  MOMBASA: { x: -18, y: 7, anchor: "end" },
};

const isLongest = ({ from, to }: { from: City; to: City }) => from !== to && from !== "NAIROBI" && to !== "NAIROBI";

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
  frame,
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
  /** Keeps the map still on these two cities while the route changes. */
  frame?: { from: City; to: City };
  align?: "xMidYMid" | "xMaxYMid" | "xMidYMin";
}) {
  const shown = frame ?? { from, to };
  const view = mapView(shown.from, shown.to, padding);
  const network = roadBetween(shown.from, shown.to);
  const road = roadBetween(from, to);
  const unit = Math.max(view.width / size.width, view.height / size.height);
  const cities = [...new Set<City>(isLongest(shown) ? [shown.from, "NAIROBI", shown.to] : [shown.from, shown.to])];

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
          {network && <path d={network} stroke={DARK} strokeWidth={11 * unit} />}
          {network && frame && <path d={network} stroke="#FFFFFF" strokeWidth={3 * unit} />}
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
        {cities.map((city) => {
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
