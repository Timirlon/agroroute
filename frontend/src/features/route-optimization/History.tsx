import { type Entry, km, time, labels, colors } from "../../shared/types";
import { useHistoryQuery } from "./api";
import { Status } from "../../shared/Status";
import { Link } from "react-router-dom";
export function HistoryTable({
  entries,
  compact = false,
}: {
  entries: Entry[];
  compact?: boolean;
}) {
  return (
    <section className="card">
      <div className="row">
        <h2>{compact ? "Recent routes" : "Saved calculations"}</h2>
        {compact && <Link to="/history">View all →</Link>}
      </div>
      {!entries.length ? (
        <p>
          No saved routes. <Link to="/planner">Plan your first route →</Link>
        </p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Origin → Destination</th>
                <th>Criterion</th>
                <th>Distance</th>
                <th>Est. time</th>
                <th>Calculated</th>
              </tr>
            </thead>
            <tbody>
              {entries.map(({ id, created, route: r }) => (
                <tr key={id}>
                  <td>
                    {compact ? (
                      <b>
                        {r.origin} → {r.destination}
                      </b>
                    ) : (
                      <details>
                        <summary>
                          {r.origin} → {r.destination}
                        </summary>
                        {r.nodes.map((n) => n.name).join(" → ")}
                      </details>
                    )}
                  </td>
                  <td>
                    <i style={{ background: colors[r.criterion] }} />
                    {labels[r.criterion]}
                  </td>
                  <td>{km(r.meters)}</td>
                  <td>{time(r.minutes)}</td>
                  <td>{new Date(created).toLocaleString("en-GB")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
export function History() {
  const q = useHistoryQuery();
  return q.data && !q.isError ? (
    <HistoryTable entries={q.data} />
  ) : (
    <Status queries={[q]} />
  );
}
