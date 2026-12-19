import { useState, type ComponentType } from "react";
import { useDispatch } from "react-redux";
import { Button, Alert, LinearProgress } from "@mui/material";
import { Route as RouteIcon } from "lucide-react";
import { useGeography } from "../../app/useGeography";
import { Status, pending } from "../../shared/Status";
import {
  type Field,
  type MapProps,
  type RoadNode,
  type Route,
  labels,
  colors,
  time,
  km,
} from "../../shared/types";
import { type Trip, useCalculateMutation } from "./api";
import { preferences } from "../gis-map/preferences";
import { notify } from "../notifications/state";
type Controls = {
  origin: string;
  destination: number;
  criterion: Trip["criterion"];
};
type Props = Controls & {
  fields: Field[];
  highways: RoadNode[];
  busy: boolean;
  failed: boolean;
  results?: Route[];
  change: (patch: Partial<Controls>) => void;
  submit: () => void;
};
export function PlannerPresenter({
  origin,
  destination,
  criterion,
  fields,
  highways,
  busy,
  failed,
  results,
  change,
  submit,
}: Props) {
  return (
    <section className="card controls">
      <h2>Route settings</h2>
      <fieldset disabled={busy}>
        <label>
          Origin
          <select
            value={origin}
            onChange={(e) => change({ origin: e.target.value })}
          >
            <optgroup label="Highway access">
              {highways.map((n) => (
                <option key={n.id} value={"h" + n.id}>
                  {n.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Fields">
              {fields.map((f) => (
                <option key={f.id} value={"f" + f.id}>
                  {f.name}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <label>
          Destination field
          <select
            value={destination}
            onChange={(e) => change({ destination: +e.target.value })}
          >
            {fields.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Optimization
          <select
            value={criterion}
            onChange={(e) =>
              change({ criterion: e.target.value as Trip["criterion"] })
            }
          >
            <option value="BOTH">Compare both routes</option>
            {Object.entries(labels).map(([v, t]) => (
              <option key={v} value={v}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <Button
          fullWidth
          variant="contained"
          disabled={busy || !destination || !origin}
          onClick={submit}
          startIcon={<RouteIcon size={18} />}
        >
          {failed
            ? "Retry"
            : criterion === "BOTH"
              ? "Compare routes"
              : "Calculate route"}
        </Button>
      </fieldset>
      {busy && <LinearProgress />}
      {failed && (
        <Alert severity="error">Calculation failed. Check the endpoints.</Alert>
      )}
      {results && (
        <>
          <h3>Route results</h3>
          <div className="results">
            {results.map((r) => (
              <div
                key={r.criterion}
                style={{ borderTop: "4px solid " + colors[r.criterion] }}
              >
                <small>{labels[r.criterion]}</small>
                <h2>{km(r.meters)}</h2>
                {time(r.minutes)}
                <br />
                <small>{r.edges.length} segments</small>
              </div>
            ))}
          </div>
          {results[0].meters === 0 && <p>Both endpoints share a gate.</p>}
        </>
      )}
    </section>
  );
}
export function Planner({ MapView }: { MapView: ComponentType<MapProps> }) {
  const { fields, network, queries } = useGeography(),
    dispatch = useDispatch();
  const [patch, set] = useState<Partial<Controls>>({});
  const [calculate, status] = useCalculateMutation();
  if (!fields || !network || pending(...queries))
    return <Status queries={queries} />;
  if (!fields.length)
    return <Alert severity="info">Create a field to plan a route.</Alert>;
  const highways = network.nodes.filter((n) => n.kind === "HIGHWAY_ACCESS");
  const values: Controls = {
    origin: "h" + highways[0].id,
    destination: fields[0].id,
    criterion: "BOTH",
    ...patch,
  };
  async function submit() {
    const { origin, criterion, destination } = values;
    const response = await calculate({
      [origin[0] === "h" ? "highwayId" : "originFieldId"]: +origin.slice(1),
      criterion,
      destinationFieldId: destination,
    });
    if (response.data) {
      dispatch(preferences.actions.showRoutes());
      dispatch(notify("Calculation saved to route history"));
    }
  }
  return (
    <div className="planner">
      <PlannerPresenter
        {...values}
        {...{ fields, highways, submit }}
        change={(v) => {
          set({ ...patch, ...v });
          status.reset();
        }}
        busy={status.isLoading}
        failed={status.isError}
        results={status.data}
      />
      <MapView routes={status.data} />
    </div>
  );
}
