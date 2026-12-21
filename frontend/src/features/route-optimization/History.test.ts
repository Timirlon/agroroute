import { expect, it } from "vitest";
import { derive, flip } from "./HistoryRows";
import type { Entry } from "../../shared/types";
const entries: Entry[] = Array.from({ length: 5000 }, (_, i) => ({
  id: i + 1,
  created: "2024-01-01",
  synthetic: i !== 0,
  route: {
    origin: "Depot " + (i % 50),
    destination: "Field " + Math.floor(i / 50),
    criterion: i % 2 ? "FASTEST_TIME" : "SHORTEST_DISTANCE",
    nodes: [],
    edges: [],
    geometry: { type: "LineString", coordinates: [] },
    meters: 5000 - i,
    minutes: i,
  },
}));
const options = {
  entries,
  sort: "recent",
  criterion: "",
  source: "",
  search: "",
};
it("combines filters and keeps server data intact", () => {
  expect(derive({ ...options, search: " DEPOT 1 " }).rows).toHaveLength(1100);
  expect(
    derive({
      ...options,
      search: "Field 0",
      source: "synthetic",
      criterion: "SHORTEST_DISTANCE",
    }).rows,
  ).toHaveLength(24);
  expect(derive({ ...options, source: "saved" }).rows.map((e) => e.id)).toEqual(
    [1],
  );
  expect(derive({ ...options, sort: "distance" }).rows[0].id).toBe(5000);
  expect(derive({ ...options, sort: "time" }).rows[0].id).toBe(1);
  expect(entries[0].id).toBe(1);
  expect(derive({ ...options, search: "missing" }).summary).toBe(
    "No matching routes",
  );
});
it("retains expanded ids independently", () => {
  const before = flip(new Set(), 2);
  expect(flip(flip(before, 3), 2)).toEqual(new Set([3]));
  expect(before).toEqual(new Set([2]));
});
