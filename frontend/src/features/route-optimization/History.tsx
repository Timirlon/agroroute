import { useState } from "react";
import { Link } from "react-router-dom";
import { type Entry, labels } from "../../shared/types";
import { Status } from "../../shared/Status";
import { useHistoryQuery } from "./api";
import { Results } from "./HistoryOptimized";
import { Head, Row } from "./HistoryRows";

export function HistoryTable({
  entries,
  compact = false,
}: {
  entries: Entry[];
  compact?: boolean;
}) {
  const [search, setSearch] = useState("");
  const [criterion, setCriterion] = useState("");
  const [source, setSource] = useState("");
  const [sort, setSort] = useState("recent");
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
      ) : compact ? (
        <div className="scroll">
          <table>
            <Head />
            <tbody>
              {entries.map((entry) => (
                <Row key={entry.id} entry={entry} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="history-controls">
            <input
              type="search"
              aria-label="Search routes"
              placeholder="Origin or destination"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              aria-label="Criterion"
              value={criterion}
              onChange={(e) => setCriterion(e.target.value)}
            >
              <option value="">All criteria</option>
              {Object.entries(labels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <select
              aria-label="Source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            >
              <option value="">All sources</option>
              <option value="synthetic">Synthetic</option>
              <option value="saved">User saved</option>
            </select>
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="recent">Recently saved</option>
              <option value="distance">Shortest distance first</option>
              <option value="time">Fastest time first</option>
            </select>
          </div>
          <Results
            entries={entries}
            search={search}
            criterion={criterion}
            source={source}
            sort={sort}
          />
        </>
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
