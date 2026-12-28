import { useAccess } from "../auth/session";
import {
  PieChart,
  Pie,
  Tooltip,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { LandPlot, Waypoints, Route, Tractor } from "lucide-react";
import { Link } from "react-router-dom";
import { useStatsQuery, type Stats } from "./api";
import { useHistoryQuery } from "../route-optimization/api";
import { HistoryTable } from "../route-optimization/History";
import {
  type Entry,
  km,
  time,
  pretty,
  colors,
  type Criterion,
} from "../../shared/types";
import { Status, pending } from "../../shared/Status";
const palette = ["#118060", "#60b699", "#34649a", "#e8aa56"];
export function DashboardPresenter({
  stats: s,
  entries,
}: {
  stats: Stats;
  entries: Entry[];
}) {
  const roads = Object.entries(s.distribution).map(([k, value]) => ({
    name: pretty(k),
    value,
  }));
  const series = (Object.keys(colors) as Criterion[]).map((k) =>
    entries.filter((e) => e.route.criterion === k),
  );
  const data = [
    {
      name: "Distance (km)",
      ...Object.fromEntries(
        series.map((a, i) => [
          i,
          a.length
            ? +(
                a.reduce((v, e) => v + e.route.meters, 0) /
                1000 /
                a.length
              ).toFixed(2)
            : null,
        ]),
      ),
    },
    {
      name: "Time (min)",
      ...Object.fromEntries(
        series.map((a, i) => [
          i,
          a.length
            ? +(a.reduce((v, e) => v + e.route.minutes, 0) / a.length).toFixed(
                2,
              )
            : null,
        ]),
      ),
    },
  ];
  const cards = [
    {
      title: "Agricultural area",
      value:
        s.hectares.toLocaleString("en-GB", { maximumFractionDigits: 1 }) +
        " ha",
      note: s.fields + " registered fields",
      Icon: LandPlot,
    },
    {
      title: "Road network",
      value: km(s.meters),
      note: s.nodes + " nodes · " + s.edges + " edges",
      Icon: Waypoints,
    },
    {
      title: "Routes calculated",
      value: s.routes,
      note: "Saved in route history",
      Icon: Route,
    },
    {
      title: "Average distance",
      value: s.routes ? km(s.averageMeters) : "—",
      note: s.routes
        ? time(s.averageMinutes) + " average time"
        : "No calculations yet",
      Icon: Tractor,
    },
  ];
  return (
    <div className="stack">
      <div className="metrics">
        {cards.map(({ title, value, note, Icon }) => (
          <section className="card metric" key={title}>
            <div className="row">
              {title}
              <Icon size={21} />
            </div>
            <strong>{value}</strong>
            <small>{note}</small>
          </section>
        ))}
      </div>
      <div className="columns">
        <section className="card">
          <h2>Road composition</h2>
          <small>Number of segments by surface</small>
          <div className="donut">
            <ResponsiveContainer width="100%" height={214}>
              <PieChart>
                <Pie
                  data={roads}
                  dataKey="value"
                  innerRadius="61%"
                  outerRadius="88%"
                  paddingAngle={3}
                  isAnimationActive={false}
                >
                  {roads.map((r, i) => (
                    <Cell key={r.name} fill={palette[i]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div>
              {roads.map((r, i) => (
                <p key={r.name}>
                  <i style={{ background: palette[i] }} />
                  {r.name} <b>{r.value}</b>
                </p>
              ))}
            </div>
          </div>
        </section>
        <section className="card">
          <h2>Optimization criteria</h2>
          <small>History averages · trips may have different endpoints</small>
          {entries.length ? (
            <>
              <ResponsiveContainer width="100%" height={187}>
                <BarChart data={data}>
                  <CartesianGrid vertical={false} stroke="#e9eef3" />
                  <XAxis dataKey="name" />
                  <YAxis width={38} />
                  <Tooltip />
                  <Bar
                    dataKey="0"
                    name="Shortest"
                    fill={colors.SHORTEST_DISTANCE}
                    maxBarSize={38}
                  />
                  <Bar
                    dataKey="1"
                    name="Fastest"
                    fill={colors.FASTEST_TIME}
                    maxBarSize={38}
                  />
                </BarChart>
              </ResponsiveContainer>
              <div>
                <i style={{ background: colors.SHORTEST_DISTANCE }} />
                Shortest ({series[0].length})　
                <i style={{ background: colors.FASTEST_TIME }} />
                Fastest ({series[1].length})
              </div>
            </>
          ) : (
            <div className="empty">
              <Route size={34} />
              <PlannerPrompt />
            </div>
          )}
        </section>
      </div>
      <HistoryTable entries={entries.slice(0, 5)} compact />
    </div>
  );
}
export function Dashboard() {
  const stats = useStatsQuery(),
    history = useHistoryQuery();
  return stats.data && history.data && !pending(stats, history) ? (
    <DashboardPresenter stats={stats.data} entries={history.data} />
  ) : (
    <Status queries={[stats, history]} />
  );
}

function PlannerPrompt() {
  return useAccess().write ? (
    <>
      <b>Compare your first two routes</b>
      <Link to="/planner">Open route optimization</Link>
    </>
  ) : (
    <b>No calculations yet</b>
  );
}
