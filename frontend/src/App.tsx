import { useEffect, lazy } from "react";
import { Outlet } from "react-router-dom";
import {
  AccountForm,
  Authentication,
  ProtectedRoute,
  Logout,
} from "./features/auth/Auth";
import { useAccess } from "./features/auth/session";
import { Suspense } from "react";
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
  Users,
  ArrowUpRight,
} from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import type { Root } from "./app/store";
import { clear } from "./features/notifications/state";
import {
  Dashboard,
  GisMap,
  Fields,
  Roads,
  Planner,
  History,
} from "./pages.lazy";
const pages = [
  ["/", "Dashboard", LayoutDashboard],
  ["/map", "GIS Map", Map],
  ["/fields", "Agricultural Fields", LandPlot],
  ["/roads", "Road Network", Waypoints],
  ["/planner", "Route Optimization", RouteIcon],
  ["/history", "Route History", Clock],
  ["/admin/users", "Users", Users],
] as const;
const Detail = lazy(() => import("./features/route-optimization/Detail"));

export default function App() {
  return (
    <Routes>
      <Route element={<Authentication />}>
        <Route path="/login" element={<AccountForm />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="map" element={<GisMap />} />
            <Route path="fields">
              <Route index element={<Fields />} />
              <Route path=":id" element={<Fields />} />
            </Route>
            <Route path="roads" element={<Roads />} />
            <Route path="history">
              <Route index element={<History />} />
              <Route path=":id" element={<Detail />} />
            </Route>
            <Route element={<ProtectedRoute roles={["ADMIN", "MANAGER"]} />}>
              <Route path="planner" element={<Planner MapView={GisMap} />} />
            </Route>
            <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
              <Route path="admin/users" element={<AccountForm create />} />
            </Route>
            <Route
              path="403"
              element={
                <Alert severity="warning">
                  Access denied. <Link to="/">Dashboard</Link>
                </Alert>
              }
            />
            <Route path="*" element={<Link to="/">Return to dashboard</Link>} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
function Layout() {
  const { user, admin, write } = useAccess();
  const { search } = useLocation();
  const path = useLocation().pathname,
    notice = useSelector((s: Root) => s.notices),
    dispatch = useDispatch();
  const parent = pages.find(
    ([url]) =>
      ["/history", "/fields"].includes(url) && path.startsWith(url + "/"),
  );
  const title = parent
    ? parent[1] + " / " + path.split("/")[2]
    : pages.find((p) => p[0] === path)?.[1] ||
      (path === "/403" ? "403" : "404 - Page not found");
  useEffect(() => {
    document.title = title + " | AgroRoute";
  }, [title]);
  const close = () => dispatch(clear());
  return (
    <div className="shell">
      <aside>
        <div className="brand">
          <Sprout size={32} /> AgroRoute
        </div>
        <nav>
          {pages
            .filter(
              ([url]) =>
                (url !== "/planner" || write) &&
                (url !== "/admin/users" || admin),
            )
            .map(([url, label, Icon]) => (
              <NavLink
                key={url}
                to={
                  url +
                  (url === "/history" && path.startsWith("/history")
                    ? search
                    : "")
                }
              >
                <Icon size={19} />
                {label}
              </NavLink>
            ))}
        </nav>
        <footer>
          {user?.username} | {user?.role} <Logout />
          <br />
          Agricultural transport GIS
        </footer>
      </aside>
      <main>
        <header>
          <div>
            <small>
              <MapPin size={14} /> Akmola region, Kazakhstan
            </small>
            <h1>
              {parent ? (
                <>
                  <Link to={parent[0] + search}>{parent[1]}</Link> /{" "}
                  {path.split("/")[2]}
                </>
              ) : (
                title
              )}
            </h1>
          </div>
          {write && path !== "/planner" && (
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
        <Suspense fallback={<LinearProgress aria-label="Loading page" />}>
          <Outlet />
        </Suspense>
        <p className="footnote"></p>
      </main>
      <Snackbar open={!!notice.text} autoHideDuration={5000} onClose={close}>
        <Alert severity={notice.error ? "error" : "success"} onClose={close}>
          {notice.text}
        </Alert>
      </Snackbar>
    </div>
  );
}
