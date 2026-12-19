import { lazy, Suspense } from "react";
import { LinearProgress } from "@mui/material";
import { NavLink, Routes, Route, useLocation, Link } from "react-router-dom";
import { Button, Snackbar, Alert } from "@mui/material";
import {
  LayoutDashboard,
  Map,
  LandPlot,
  Waypoints,
  Route as RouteIcon,
  History as Clock,
  MapPin,
  Sprout,
  ArrowUpRight,
} from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import type { Root } from "./app/store";
import { clear } from "./features/notifications/state";
const Dashboard = lazy(() =>
  import("./features/dashboard/Dashboard").then((m) => ({
    default: m.Dashboard,
  })),
);
const GisMap = lazy(() =>
  import("./features/gis-map/Map").then((m) => ({ default: m.GisMap })),
);
const Fields = lazy(() =>
  import("./features/fields/Fields").then((m) => ({ default: m.Fields })),
);
const Roads = lazy(() =>
  import("./features/road-network/Roads").then((m) => ({ default: m.Roads })),
);
const Planner = lazy(() =>
  import("./features/route-optimization/Planner").then((m) => ({
    default: m.Planner,
  })),
);
const History = lazy(() =>
  import("./features/route-optimization/History").then((m) => ({
    default: m.History,
  })),
);
const pages = [
  ["/", "Dashboard", LayoutDashboard, <Dashboard />],
  ["/map", "GIS Map", Map, <GisMap />],
  ["/fields", "Agricultural Fields", LandPlot, <Fields />],
  ["/roads", "Road Network", Waypoints, <Roads />],
  ["/planner", "Route Optimization", RouteIcon, <Planner MapView={GisMap} />],
  ["/history", "Route History", Clock, <History />],
] as const;
export default function App() {
  const path = useLocation().pathname,
    notice = useSelector((s: Root) => s.notices),
    dispatch = useDispatch();
  const close = () => dispatch(clear());
  return (
    <div className="shell">
      <aside>
        <div className="brand">
          <Sprout size={32} /> AgroRoute
        </div>
        <nav>
          {pages.map(([url, label, Icon]) => (
            <NavLink key={url} to={url}>
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <footer>
          Research prototype
          <br />
          Agricultural transport GIS
        </footer>
      </aside>
      <main>
        <header>
          <div>
            <small>
              <MapPin size={14} /> Akmola, Kazakhstan　·　Synthetic
              demonstration data
            </small>
            <h1>
              {pages.find((p) => p[0] === path)?.[1] || "Page unavailable"}
            </h1>
          </div>
          {path !== "/planner" && (
            <Button
              component={Link}
              to="/planner"
              variant="contained"
              endIcon={<ArrowUpRight size={17} />}
            >
              Plan route
            </Button>
          )}
        </header>
        <Suspense fallback={<LinearProgress />}>
          <Routes>
            {pages.map(([path, , , element]) => (
              <Route key={path} path={path} element={element} />
            ))}
            <Route path="*" element={<Link to="/">Dashboard</Link>} />
          </Routes>
        </Suspense>
        <p className="footnote">
          Simulated roads and parcels · Travel times use assumed speeds and are
          for demonstration only.
        </p>
      </main>
      <Snackbar open={!!notice.text} autoHideDuration={5000} onClose={close}>
        <Alert severity={notice.error ? "error" : "success"} onClose={close}>
          {notice.text}
        </Alert>
      </Snackbar>
    </div>
  );
}
