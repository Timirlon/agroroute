import type { Polygon, LineString } from "geojson";
export type Field = {
  id: number;
  name: string;
  description: string;
  hectares: number;
  boundary: Polygon;
  accessNodeId: number;
};
export type RoadNode = {
  id: number;
  name: string;
  lat: number;
  lon: number;
  kind: "HIGHWAY_ACCESS" | "FIELD_ACCESS" | "INTERSECTION";
};
export type Edge = {
  id: number;
  sourceId: number;
  targetId: number;
  surface: "HIGHWAY" | "PAVED_ROAD" | "GRAVEL_ROAD" | "DIRT_ROAD";
  meters: number;
  speed: number;
  bidirectional: boolean;
};
export type Network = { nodes: RoadNode[]; edges: Edge[] };
export type Criterion = "SHORTEST_DISTANCE" | "FASTEST_TIME";
export type Route = Network & {
  origin: string;
  destination: string;
  criterion: Criterion;
  geometry: LineString;
  meters: number;
  minutes: number;
};
export type Entry = { id: number; created: string; route: Route; synthetic: boolean };
export type MapProps = { routes?: Route[] };
export const labels = {
  SHORTEST_DISTANCE: "Shortest distance",
  FASTEST_TIME: "Fastest time",
};
export const colors = { SHORTEST_DISTANCE: "#1464dc", FASTEST_TIME: "#e76a13" };
export const km = (m: number) => (m / 1000).toFixed(2) + " km";
export const time = (m: number) => m.toFixed(1) + " min";
export const pretty = (s: string) =>
  s[0] + s.slice(1).toLowerCase().replaceAll("_", " ");
