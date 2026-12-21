import { lazy } from "react";
export const Dashboard = lazy(() =>
  import("./features/dashboard/Dashboard").then((m) => ({
    default: m.Dashboard,
  })),
);
export const GisMap = lazy(() =>
  import("./features/gis-map/Map").then((m) => ({ default: m.GisMap })),
);
export const Fields = lazy(() =>
  import("./features/fields/Fields").then((m) => ({ default: m.Fields })),
);
export const Roads = lazy(() =>
  import("./features/road-network/Roads").then((m) => ({ default: m.Roads })),
);
export const Planner = lazy(() =>
  import("./features/route-optimization/Planner").then((m) => ({
    default: m.Planner,
  })),
);
export const History = lazy(() =>
  import("./features/route-optimization/History").then((m) => ({
    default: m.History,
  })),
);
