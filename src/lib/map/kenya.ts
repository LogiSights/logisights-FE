import { CITIES } from "@/lib/labels";
import type { City } from "@/types/models";

/** public/maps/kenya.webp covers this many map units. Every point below is in the same units. */
export const MAP_SIZE = { width: 2000, height: 1500 };

/** Where public/maps/kenya-wide.webp goes. It has less detail, but fills a wide window. */
export const WIDE_MAP = { x: -1400, y: -300, width: 4800, height: 2200 };

export const CITY_POINTS: Record<City, { x: number; y: number }> = {
  NAIROBI: { x: 1021, y: 611 },
  MOMBASA: { x: 1539, y: 1113 },
  KISUMU: { x: 646, y: 393 },
  NAKURU: { x: 886, y: 428 },
  ELDORET: { x: 739, y: 283 },
  THIKA: { x: 1066, y: 565 },
  NAIVASHA: { x: 950, y: 507 },
  MACHAKOS: { x: 1101, y: 653 },
  MALINDI: { x: 1621, y: 963 },
};

/** Real roads from OpenStreetMap, simplified. Lengths match RoadNetwork.java in the API. */
const ROADS: { ends: [City, City]; km: number; points: string }[] = [
  {
    ends: ["KISUMU", "NAKURU"],
    km: 180,
    points:
      "646 393 649 388 656 385 699 387 714 393 724 403 724 405 730 407 732 410 745 416 755 413 754 418 765 415 777 408 779 404 787 403 802 409 816 405 822 415 827 418 832 414 841 413 881 429 886 428",
  },
  {
    ends: ["ELDORET", "NAKURU"],
    km: 153,
    points:
      "739 283 744 288 743 294 760 327 775 348 775 357 788 362 786 376 788 379 797 378 805 383 808 391 812 393 813 402 822 415 827 418 832 414 841 413 881 429 886 428",
  },
  {
    ends: ["KISUMU", "ELDORET"],
    km: 118,
    points:
      "646 393 649 387 640 375 639 368 657 362 659 357 680 342 690 344 693 341 714 340 716 324 724 315 724 306 731 301 739 287 739 283",
  },
  {
    ends: ["NAKURU", "NAIVASHA"],
    km: 68,
    points:
      "886 428 897 431 902 439 916 448 940 484 942 499 950 504 950 507",
  },
  {
    ends: ["NAIVASHA", "NAIROBI"],
    km: 87,
    points:
      "950 507 960 536 981 558 981 573 984 580 987 583 992 600 997 605 1017 606 1021 611",
  },
  {
    ends: ["NAIROBI", "THIKA"],
    km: 44,
    points:
      "1021 611 1045 589 1048 583 1055 581 1066 565",
  },
  {
    ends: ["NAIROBI", "MACHAKOS"],
    km: 62,
    points:
      "1021 611 1023 616 1036 622 1047 637 1077 656 1088 657 1101 653",
  },
  {
    ends: ["NAIROBI", "MOMBASA"],
    km: 482,
    points:
      "1021 611 1023 616 1036 622 1047 637 1079 658 1088 678 1090 694 1094 706 1100 711 1102 721 1112 735 1136 755 1162 770 1169 772 1199 789 1214 803 1219 812 1228 817 1251 859 1262 864 1283 879 1301 905 1317 918 1323 928 1327 966 1334 995 1343 998 1368 1022 1429 1058 1459 1063 1467 1068 1490 1068 1514 1091 1517 1102 1524 1107 1532 1107 1533 1111 1539 1113",
  },
  {
    ends: ["MACHAKOS", "MOMBASA"],
    km: 439,
    points:
      "1101 653 1100 662 1088 677 1090 694 1094 706 1100 711 1102 721 1109 732 1136 755 1162 770 1169 772 1199 789 1214 803 1219 812 1228 817 1251 859 1262 864 1283 879 1301 905 1317 918 1323 928 1327 966 1334 995 1343 998 1368 1022 1429 1058 1459 1063 1467 1068 1490 1068 1514 1091 1517 1102 1524 1107 1532 1107 1533 1111 1539 1113",
  },
  {
    ends: ["MOMBASA", "MALINDI"],
    km: 116,
    points:
      "1539 1113 1549 1099 1552 1100 1553 1093 1563 1077 1567 1065 1568 1053 1565 1049 1572 1041 1581 1010 1581 1000 1587 993 1588 986 1595 980 1604 978 1610 970 1621 963",
  },
];

export interface Padding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

const even = (size: number): Padding => ({ top: size, right: size, bottom: size, left: size });

/** The towns a parcel passes on the shortest way, both ends included. */
export function townsBetween(from: City, to: City): City[] {
  const shortest = new Map<City, { km: number; towns: City[] }>([[from, { km: 0, towns: [from] }]]);
  // Going over all roads once per town is enough to reach every town by its shortest way.
  for (let round = 1; round < CITIES.length; round++) {
    for (const { ends, km } of ROADS) {
      for (const [start, end] of [ends, ends.toReversed()]) {
        const way = shortest.get(start);
        if (way && way.km + km < (shortest.get(end)?.km ?? Infinity)) {
          shortest.set(end, { km: way.km + km, towns: [...way.towns, end] });
        }
      }
    }
  }
  return shortest.get(to)!.towns;
}

const reversed = (points: string) => points.replace(/(\d+) (\d+)/g, "$1,$2").split(" ").reverse().join(" ").replaceAll(",", " ");

function road(from: City, to: City): string {
  const { ends, points } = ROADS.find((road) => road.ends.includes(from) && road.ends.includes(to))!;
  return ends[0] === from ? points : reversed(points);
}

/** One line along the road from one town to another, drawn in the direction of travel. Null within one town. */
export function roadBetween(from: City, to: City): string | null {
  const towns = townsBetween(from, to);
  if (towns.length === 1) return null;
  return `M${towns.slice(1).map((town, index) => road(towns[index], town)).join(" ")}`;
}

export const ALL_ROADS = ROADS.map(({ points }) => `M${points}`).join("");

/** The part of the map that shows all these towns. One town on its own gets its surroundings. */
export function mapView(towns: City[], padding: Padding = even(towns.length === 1 ? 180 : 60)) {
  const xs = towns.map((town) => CITY_POINTS[town].x);
  const ys = towns.map((town) => CITY_POINTS[town].y);
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  return {
    x: left - padding.left,
    y: top - padding.top,
    width: Math.max(...xs) - left + padding.left + padding.right,
    height: Math.max(...ys) - top + padding.top + padding.bottom,
  };
}
