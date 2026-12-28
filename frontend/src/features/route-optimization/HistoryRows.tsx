import { Link, useLocation } from "react-router-dom";
import { type Entry, km, time, labels, colors } from "../../shared/types";
export type Options = {
  entries: Entry[];
  search: string;
  criterion: string;
  source: string;
  sort: string;
};
export function derive({ entries, search, criterion, source, sort }: Options) {
  const term = search.trim().toLowerCase();
  const rows = entries.filter(
    ({ route: r, synthetic }) =>
      (!source || synthetic === (source === "synthetic")) &&
      (!criterion || criterion === r.criterion) &&
      (!term ||
        r.origin.toLowerCase().includes(term) ||
        r.destination.toLowerCase().includes(term)),
  );
  rows.sort(
    (a, b) =>
      (sort === "distance"
        ? a.route.meters - b.route.meters
        : sort === "time"
          ? a.route.minutes - b.route.minutes
          : 0) || b.id - a.id,
  );
  let meters = 0,
    minutes = 0;
  for (const { route } of rows) {
    meters += route.meters;
    minutes += route.minutes;
  }
  return {
    rows,
    summary: rows.length
      ? rows.length +
        " routes · Mean distance " +
        km(meters / rows.length) +
        " · Mean time " +
        time(minutes / rows.length)
      : "No matching routes",
  };
}
export function Head() {
  return (
    <thead>
      <tr>
        <th>Origin → Destination</th>
        <th>Criterion</th>
        <th>Distance</th>
        <th>Est. time</th>
        <th>Calculated</th>
      </tr>
    </thead>
  );
}
export function Row({
  entry: { id, route: r, created, synthetic },
  expanded,
  toggle,
  index,
  measure,
}: {
  entry: Entry;
  expanded?: boolean;
  toggle?: (id: number) => void;
  index?: number;
  measure?: (el: HTMLTableRowElement | null) => void;
}) {
  const { search } = useLocation();
  const name = (
    <>
      {r.origin} → {r.destination} {synthetic && <small>Synthetic</small>}
    </>
  );
  return (
    <tr ref={measure} data-index={index} data-route={id}>
      <td>
        {toggle ? (
          <>
            <button
              className="route-expand"
              aria-expanded={expanded}
              onClick={() => toggle(id)}
            >
              {expanded ? "▾" : "▸"} {name}
            </button>
            {expanded && <div>{r.nodes.map((n) => n.name).join(" → ")}</div>}
          </>
        ) : (
          <b>{name}</b>
        )}
      </td>
      <td>
        <i style={{ background: colors[r.criterion] }} />
        {labels[r.criterion]}
      </td>
      <td>{km(r.meters)}</td>
      <td>{time(r.minutes)}</td>
      <td>
        <Link to={"/history/" + id + search}>
          {new Date(created).toLocaleString("en-GB")}
        </Link>
      </td>
    </tr>
  );
}
export function flip(ids: Set<number>, id: number) {
  const next = new Set(ids);
  if (!next.delete(id)) next.add(id);
  return next;
}
