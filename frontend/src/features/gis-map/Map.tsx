import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  GeoJSON,
  useMap,
} from "react-leaflet";
import { Checkbox, FormControlLabel } from "@mui/material";
import { type LatLngTuple, latLngBounds } from "leaflet";
import { useGeography } from "../../app/useGeography";
import type { Root } from "../../app/store";
import { selection } from "../fields/selection";
import { Status, pending } from "../../shared/Status";
import {
  colors,
  km,
  pretty,
  labels,
  time,
  type Field,
  type Network,
  type MapProps,
  type RoadNode,
} from "../../shared/types";
import { layers, preferences } from "./preferences";
const surfaces = {
  HIGHWAY: "#303e50",
  PAVED_ROAD: "#5b6778",
  GRAVEL_ROAD: "#778292",
  DIRT_ROAD: "#867a70",
};
const dots = {
  HIGHWAY_ACCESS: "#7347bb",
  INTERSECTION: "#48566a",
  FIELD_ACCESS: "#008461",
};
const xy = (p: number[]): LatLngTuple => [p[1], p[0]];
const pos = (n: RoadNode): LatLngTuple => [n.lat, n.lon];
export function Roads({ network }: { network: Network }) {
  const index = new Map(network.nodes.map((n) => [n.id, n]));
  return (
    <>
      {network.edges.map((e) => (
        <Polyline
          key={e.id}
          positions={[pos(index.get(e.sourceId)!), pos(index.get(e.targetId)!)]}
          pathOptions={{
            weight: e.surface === "HIGHWAY" ? 6 : 4,
            color: surfaces[e.surface],
            dashArray:
              e.surface === "DIRT_ROAD"
                ? "4 7"
                : e.surface === "GRAVEL_ROAD"
                  ? "10 5"
                  : undefined,
          }}
        >
          <Popup>
            <b>
              {pretty(e.surface)} #{e.id}
            </b>
            <br />
            {e.sourceId} {e.bidirectional ? "↔" : "→"} {e.targetId} ·{" "}
            {km(e.meters)} · {e.speed} km/h
          </Popup>
        </Polyline>
      ))}
    </>
  );
}
function Fit({ points, focus }: { points: LatLngTuple[]; focus: string }) {
  const map = useMap();
  const key = JSON.stringify(points);
  useEffect(() => {
    const resize = new ResizeObserver(() => map.invalidateSize());
    resize.observe(map.getContainer());
    return () => resize.disconnect();
  }, [map]);
  useEffect(() => {
    const bounds = latLngBounds(JSON.parse(key));
    if (bounds.isValid())
      map.fitBounds(bounds, { padding: [38, 38], maxZoom: 15, animate: false });
  }, [map, key, focus]);
  return null;
}
type Props = MapProps & {
  network: Network;
  fields: Field[];
  selected: number | null;
  select: (id: number) => void;
  visible: typeof layers;
  toggle: (k: keyof typeof layers) => void;
  offline: boolean;
  fail: () => void;
};
export function MapPresenter({
  network,
  fields,
  selected,
  select,
  visible,
  toggle,
  routes = [],
  offline,
  fail,
}: Props) {
  const active = fields.find((f) => f.id === selected);
  const points = routes.length
    ? routes.flatMap((r) => r.geometry.coordinates.map(xy))
    : active
      ? active.boundary.coordinates[0].map(xy)
      : network.nodes.map(pos);
  return (
    <section className="card map">
      <div className="toolbar">
        {(Object.keys(layers) as (keyof typeof layers)[]).map((k) => (
          <FormControlLabel
            key={k}
            label={k}
            control={
              <Checkbox
                size="small"
                checked={visible[k]}
                onChange={() => toggle(k)}
              />
            }
          />
        ))}
        {offline && <small>Local vectors · tiles unavailable</small>}
      </div>
      <MapContainer center={[51.717, 70.76]} zoom={12} scrollWheelZoom>
        {visible.OpenStreetMap && !offline && (
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            eventHandlers={{ tileerror: fail }}
          />
        )}
        <Fit points={points} focus={String(selected)} />
        {visible.Fields &&
          fields.map((f) => (
            <GeoJSON
              key={JSON.stringify(f)}
              data={f.boundary}
              style={{
                color: f.id === selected ? "#004535" : "#258450",
                weight: f.id === selected ? 4 : 2,
                fillColor: "#43ad68",
                fillOpacity: f.id === selected ? 0.75 : 0.45,
              }}
              eventHandlers={{ click: () => select(f.id) }}
            >
              <Popup>
                <b>{f.name}</b>
                <br />
                {f.hectares} ha · Gate {f.accessNodeId}
                <br />
                {f.description}
              </Popup>
            </GeoJSON>
          ))}
        {visible.Roads && <Roads network={network} />}
        {visible.Routes &&
          routes.map((r, i) => (
            <Polyline
              key={r.criterion}
              positions={r.geometry.coordinates.map(xy)}
              pathOptions={{
                color: colors[r.criterion],
                weight: i ? 5 : 8,
                dashArray: i ? "12 7" : undefined,
              }}
            >
              <Popup>
                {labels[r.criterion]} · {km(r.meters)} · {time(r.minutes)}
              </Popup>
            </Polyline>
          ))}
        {visible.Nodes &&
          network.nodes.map((n) => (
            <CircleMarker
              key={n.id}
              center={pos(n)}
              radius={n.kind === "INTERSECTION" ? 4 : 7}
              pathOptions={{
                fillOpacity: 1,
                color: "#fff",
                weight: 2,
                fillColor: dots[n.kind],
              }}
            >
              <Popup>
                <b>
                  {n.name} #{n.id}
                </b>
                <br />
                {pretty(n.kind)}
                <br />
                {n.lat}, {n.lon}
              </Popup>
            </CircleMarker>
          ))}
      </MapContainer>
      <div className="legend">
        {Object.entries({
          Field: "#43ad68",
          ...surfaces,
          ...dots,
          ...colors,
        }).map(([k, c]) => (
          <span key={k}>
            <i style={{ background: c }} />
            {pretty(k)}
          </span>
        ))}
      </div>
    </section>
  );
}
export function GisMap({ routes }: MapProps) {
  const { fields, network, queries } = useGeography(),
    dispatch = useDispatch();
  const selected = useSelector((s: Root) => s.selection.id),
    visible = useSelector((s: Root) => s.map);
  const [offline, setOffline] = useState(false);
  if (!fields || !network || pending(...queries))
    return <Status queries={queries} />;
  return (
    <MapPresenter
      {...{ fields, network, selected, visible, offline, routes }}
      fail={() => setOffline(true)}
      select={(id) =>
        dispatch(selection.actions.select(id === selected ? null : id))
      }
      toggle={(k) => {
        if (k === "OpenStreetMap") setOffline(false);
        dispatch(preferences.actions.toggle(k));
      }}
    />
  );
}
