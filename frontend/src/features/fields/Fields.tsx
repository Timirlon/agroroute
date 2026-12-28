import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Alert, LinearProgress } from "@mui/material";
import type { Root, store } from "../../app/store";
import { search } from "../../app/reads";
import { useAccess } from "../auth/session";
import "leaflet/dist/leaflet.css";
import { useState } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  TextField,
} from "@mui/material";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  CircleMarker,
  MapContainer,
  Polygon,
  Tooltip,
  useMapEvents,
} from "react-leaflet";
import { useGeography } from "../../app/useGeography";
import type { Field, Network } from "../../shared/types";
import { pending, Status } from "../../shared/Status";
import { preferences } from "../gis-map/preferences";
import { selection } from "./selection";
import { useSaveMutation, useRemoveMutation } from "./api";
import { notify } from "../notifications/state";
type Draft = Omit<Field, "id"> & { id?: number };
function Clicks({ add }: { add: (p: number[]) => void }) {
  useMapEvents({ click: (e) => add([e.latlng.lng, e.latlng.lat]) });
  return null;
}
function Editor({
  draft,
  network,
  close,
}: {
  draft: Draft;
  network: Network;
  close: () => void;
}) {
  const [points, set] = useState(draft.boundary.coordinates[0].slice(0, -1));
  const [gate, choose] = useState(draft.accessNodeId);
  const [save, { isLoading }] = useSaveMutation(),
    dispatch = useDispatch();
  const gates = network.nodes.filter((n) => n.kind === "FIELD_ACCESS");
  const positions = points.map(([x, y]): [number, number] => [y, x]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const response = await save({
      ...draft,
      name: String(data.get("name")),
      description: String(data.get("description")),
      hectares: Number(data.get("ha")),
      accessNodeId: gate,
      boundary: { type: "Polygon", coordinates: [[...points, points[0]]] },
    });
    if (response.data) {
      dispatch(notify("Field saved"));
      close();
    }
  }
  return (
    <Dialog
      open
      maxWidth="md"
      fullWidth
      onClose={isLoading ? undefined : close}
    >
      <form onSubmit={submit}>
        <DialogTitle>{draft.id ? "Edit field" : "New field"}</DialogTitle>
        <DialogContent>
          <div className="form">
            <TextField
              name="name"
              required
              label="Field name"
              defaultValue={draft.name}
              inputProps={{ maxLength: 100 }}
            />
            <TextField
              name="ha"
              type="number"
              label="Area (ha)"
              defaultValue={draft.hectares || ""}
              required
              inputProps={{ min: 0.0001, step: "any" }}
            />
            <TextField
              name="description"
              label="Description"
              defaultValue={draft.description}
              inputProps={{ maxLength: 2000 }}
            />
            <label>
              Access point
              <select value={gate} onChange={(e) => choose(+e.target.value)}>
                {gates.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name} · {n.id}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p>
            Click to add vertices around the highlighted gate. The outline
            closes automatically.
          </p>
          <MapContainer
            style={{ height: 310 }}
            center={positions[0] ?? [51.717, 70.76]}
            zoom={positions.length ? 14 : 11}
            doubleClickZoom={false}
          >
            <Clicks add={(p) => set([...points, p])} />
            {gates.map((n) => (
              <CircleMarker
                key={n.id}
                center={[n.lat, n.lon]}
                radius={6}
                pathOptions={{ color: n.id === gate ? "#e26814" : "#425772" }}
                eventHandlers={{ click: () => choose(n.id) }}
                bubblingMouseEvents={false}
              >
                <Tooltip>{n.name}</Tooltip>
              </CircleMarker>
            ))}
            {positions.length > 0 && (
              <Polygon
                positions={positions}
                interactive={false}
                color="#148558"
              />
            )}
            {positions.map((p, i) => (
              <CircleMarker key={i} center={p} interactive={false} radius={3} />
            ))}
          </MapContainer>
          {points.length} vertices{" "}
          <Button onClick={() => set(points.slice(0, -1))}>Undo</Button>
          <Button onClick={() => set([])}>Clear</Button>
        </DialogContent>
        <DialogActions>
          <Button disabled={isLoading} onClick={close}>
            Cancel
          </Button>
          <Button
            variant="contained"
            type="submit"
            disabled={isLoading || points.length < 3}
          >
            Save field
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
export function Fields() {
  const { network, fields, queries } = useGeography();
  const [draft, edit] = useState<Draft>(),
    [target, confirm] = useState<Field>();
  const dispatch = useDispatch<typeof store.dispatch>(),
    navigate = useNavigate(),
    [remove, state] = useRemoveMutation();
  const { id } = useParams(),
    { admin, write } = useAccess();
  const detail = fields?.find((field) => String(field.id) === id);
  const [term, setTerm] = useState(""),
    [attempt, retry] = useState(0);
  const key = term.trim().toLowerCase();
  const result = useSelector((s: Root) => s.search);
  useEffect(() => {
    if (!key || !fields) return;
    let cancel: (() => void) | undefined;
    const timer = setTimeout(() => {
      const task = dispatch(search.load(key));
      cancel = () => task.abort();
    }, 300);
    return () => {
      clearTimeout(timer);
      cancel?.();
      dispatch(search.reset());
    };
  }, [key, fields, dispatch, attempt]);
  const ids = new Set(result.data);
  const rows = key ? fields?.filter((field) => ids.has(field.id)) : fields;
  if (!rows || !network || !fields || pending(...queries))
    return <Status queries={queries} />;
  const locate = (f: Field) => {
    dispatch(preferences.actions.showFields());
    dispatch(selection.actions.select(f.id));
    navigate("/map");
  };
  return (
    <section className="card">
      <div className="row">
        <h2>Field register · {fields.length}</h2>
        {write && (
          <Button
            variant="contained"
            onClick={() =>
              edit({
                name: "",
                description: "",
                hectares: 0,
                accessNodeId: network.nodes.find(
                  (n) => n.kind === "FIELD_ACCESS",
                )!.id,
                boundary: { type: "Polygon", coordinates: [[]] },
              })
            }
          >
            + New field
          </Button>
        )}
      </div>
      {id && !detail && <Alert severity="warning">Field not found</Alert>}
      <TextField
        label="Search fields"
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      {key && (result.key !== key || result.status === "pending") ? (
        <LinearProgress />
      ) : key && result.status === "error" ? (
        <Alert
          severity="error"
          action={<Button onClick={() => retry(attempt + 1)}>Retry</Button>}
        >
          Search failed
        </Alert>
      ) : !rows.length ? (
        <p>{key ? "No matching fields" : "No fields yet."}</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Field</th>
                <th>Area</th>
                <th>Access node</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((f) => (
                <tr key={f.id}>
                  <td>
                    <Button onClick={() => navigate("/fields/" + f.id)}>
                      {f.name}
                    </Button>
                  </td>
                  <td>{f.hectares} ha</td>
                  <td>#{f.accessNodeId}</td>
                  <td>
                    <Button onClick={() => locate(f)}>Locate</Button>
                    {write && <Button onClick={() => edit(f)}>Edit</Button>}
                    {admin && (
                      <Button color="error" onClick={() => confirm(f)}>
                        Delete
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {draft && (
        <Editor {...{ draft, network }} close={() => edit(undefined)} />
      )}
      {detail && (
        <Dialog open onClose={() => navigate("/fields", { replace: true })}>
          <DialogTitle>
            {detail.name} · #{detail.id}
          </DialogTitle>
          <DialogContent>
            {detail.description}
            <p>
              {detail.hectares} ha · Gate {detail.accessNodeId}
            </p>
            Boundary (longitude, latitude)
            <pre>
              {detail.boundary.coordinates[0]
                .map((p) => p.join(", "))
                .join("\n")}
            </pre>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => navigate("/fields", { replace: true })}>
              Close
            </Button>
            <Button onClick={() => locate(detail)}>Locate</Button>
          </DialogActions>
        </Dialog>
      )}
      {target && (
        <Dialog open>
          <DialogTitle>Delete {target.name}?</DialogTitle>
          <DialogContent>
            Saved route history will remain available.
          </DialogContent>
          <DialogActions>
            <Button
              disabled={state.isLoading}
              onClick={() => confirm(undefined)}
            >
              Cancel
            </Button>
            <Button
              color="error"
              disabled={state.isLoading}
              onClick={async () => {
                if (!("error" in (await remove(target.id)))) {
                  confirm(undefined);
                  dispatch(selection.actions.select(null));
                  dispatch(notify("Field deleted"));
                }
              }}
            >
              Delete field
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </section>
  );
}
