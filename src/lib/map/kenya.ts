import type { City } from "@/types/models";

/** public/maps/kenya.webp covers this many map units. Every point below is in the same units. */
export const MAP_SIZE = { width: 2000, height: 1500 };

/** Where public/maps/kenya-wide.webp goes. It has less detail, but fills a wide window. */
export const WIDE_MAP = { x: -1400, y: -300, width: 4800, height: 2200 };

export const CITY_POINTS: Record<City, { x: number; y: number }> = {
  KISUMU: { x: 646, y: 393 },
  NAIROBI: { x: 1021, y: 611 },
  MOMBASA: { x: 1539, y: 1113 },
};

// Real roads from OpenStreetMap, simplified.
const KISUMU_TO_NAIROBI =
  "M646 393 645 394 650 396 655 403 664 404 667 407 678 407 681 411 683 423 691 433 690 443 693 448 690 455 696 468 694 474 701 486 700 495 703 502 715 499 715 503 721 511 728 512 736 517 745 519 752 518 753 522 750 525 761 531 765 544 768 550 804 558 808 561 817 563 827 570 837 573 842 576 847 576 849 574 864 575 869 581 872 580 873 577 878 577 880 579 889 575 899 576 901 575 905 577 919 577 924 575 934 566 954 563 978 555 981 558 982 576 984 579 987 582 989 590 993 599 1000 605 1017 606 1021 611";
const NAIROBI_TO_MOMBASA =
  "M1021 611 1023 616 1028 618 1033 618 1036 621 1047 636 1079 657 1089 677 1090 693 1094 705 1100 710 1102 720 1112 734 1136 754 1147 758 1162 769 1169 771 1179 778 1186 779 1200 788 1214 802 1219 811 1228 816 1238 831 1239 836 1246 846 1251 858 1262 863 1283 878 1302 904 1307 909 1310 910 1317 918 1323 927 1326 946 1327 965 1335 995 1337 997 1344 997 1368 1022 1430 1058 1434 1058 1452 1062 1459 1062 1467 1068 1485 1066 1490 1067 1514 1091 1518 1101 1524 1106 1532 1107 1533 1110 1539 1113";

export interface Padding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

const even = (size: number): Padding => ({ top: size, right: size, bottom: size, left: size });

const reversed = (path: string) =>
  `M${path
    .slice(1)
    .split(" ")
    .reduce<string[]>((points, value, index, all) => (index % 2 ? points : [`${value} ${all[index + 1]}`, ...points]), [])
    .join(" ")}`;

/** The road from one city to another, drawn in the direction of travel. Null within one city. */
export function roadBetween(from: City, to: City): string | null {
  const eastward: Partial<Record<`${City}-${City}`, string>> = {
    "KISUMU-NAIROBI": KISUMU_TO_NAIROBI,
    "NAIROBI-MOMBASA": NAIROBI_TO_MOMBASA,
    "KISUMU-MOMBASA": `${KISUMU_TO_NAIROBI} ${NAIROBI_TO_MOMBASA.slice(1)}`,
  };
  const back = eastward[`${to}-${from}`];
  return eastward[`${from}-${to}`] ?? (back ? reversed(back) : null);
}

/** The part of the map that shows both cities. One city on its own gets its surroundings. */
export function mapView(from: City, to: City, padding: Padding = even(from === to ? 180 : 60)) {
  const [a, b] = [CITY_POINTS[from], CITY_POINTS[to]];
  return {
    x: Math.min(a.x, b.x) - padding.left,
    y: Math.min(a.y, b.y) - padding.top,
    width: Math.abs(a.x - b.x) + padding.left + padding.right,
    height: Math.abs(a.y - b.y) + padding.top + padding.bottom,
  };
}
