import { useNetworkQuery } from "./api";
import { Status } from "../../shared/Status";
import { km, pretty } from "../../shared/types";
import { Link } from "react-router-dom";
export function Roads() {
  const query = useNetworkQuery();
  if (!query.data || query.isError) return <Status queries={[query]} />;
  const { nodes, edges } = query.data;
  return (
    <>
      <p>
        <Link to="/map">Inspect on GIS map →</Link>
      </p>
      <div className="columns">
        <section className="card scroll">
          <h2>Nodes · {nodes.length}</h2>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Type</th>
                <th>Lat, lon</th>
              </tr>
            </thead>
            <tbody>
              {nodes.map((n) => (
                <tr key={n.id}>
                  <td>{n.id}</td>
                  <td>{n.name}</td>
                  <td>{pretty(n.kind)}</td>
                  <td>
                    {n.lat}, {n.lon}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="card scroll">
          <h2>Edges · {edges.length}</h2>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nodes</th>
                <th>Type</th>
                <th>Length</th>
                <th>km/h</th>
              </tr>
            </thead>
            <tbody>
              {edges.map((e) => (
                <tr key={e.id}>
                  <td>{e.id}</td>
                  <td>
                    {e.sourceId} {e.bidirectional ? "↔" : "→"} {e.targetId}
                  </td>
                  <td>{pretty(e.surface)}</td>
                  <td>{km(e.meters)}</td>
                  <td>{e.speed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
