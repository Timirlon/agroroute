import { it, expect, vi, afterEach } from "vitest";
import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { selection } from "../features/fields/selection";
import { preferences } from "../features/gis-map/preferences";
import { notices, notify } from "../features/notifications/state";
import { DashboardPresenter } from "../features/dashboard/Dashboard";
import { PlannerPresenter } from "../features/route-optimization/Planner";
import { Status } from "../shared/Status";
import type { Route } from "../shared/types";
afterEach(cleanup);
it("stores field and layer choices independently", () => {
  expect(selection.reducer(undefined, selection.actions.select(4)).id).toBe(4);
  expect(
    preferences.reducer(undefined, preferences.actions.toggle("Roads")).Roads,
  ).toBe(false);
  expect(notices.reducer(undefined, notify("Saved")).text).toBe("Saved");
});
it("retries a failed read after loading", () => {
  const refetch = vi.fn();
  const { rerender } = render(
    <Status queries={[{ refetch, isError: false, isLoading: true }]} />,
  );
  screen.getByRole("progressbar");
  rerender(<Status queries={[{ refetch, isError: true, isLoading: false }]} />);
  fireEvent.click(screen.getByText("Retry"));
  expect(refetch).toHaveBeenCalledOnce();
});
const controls = {
  origin: "h1",
  destination: 1,
  criterion: "BOTH" as const,
  fields: [
    {
      id: 1,
      name: "A",
      description: "",
      hectares: 1,
      accessNodeId: 2,
      boundary: { type: "Polygon" as const, coordinates: [] },
    },
  ],
  highways: [
    { id: 1, name: "West", lat: 51, lon: 70, kind: "HIGHWAY_ACCESS" as const },
  ],
  busy: false,
  failed: false,
  change: vi.fn(),
  submit: vi.fn(),
};
it("changes criterion and submits once while idle", () => {
  const { rerender } = render(<PlannerPresenter {...controls} />);
  fireEvent.change(screen.getByLabelText("Optimization"), {
    target: { value: "FASTEST_TIME" },
  });
  expect(controls.change).toHaveBeenCalledWith({ criterion: "FASTEST_TIME" });
  fireEvent.click(screen.getByText("Compare routes"));
  rerender(<PlannerPresenter {...controls} busy />);
  expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
  expect(controls.submit).toHaveBeenCalledOnce();
  rerender(<PlannerPresenter {...controls} failed />);
  screen.getByRole("alert");
  screen.getByText("Retry");
});
it("shows both estimated outcomes", () => {
  const route: Route = {
    nodes: [],
    edges: [],
    geometry: { type: "LineString", coordinates: [] },
    origin: "West",
    destination: "A",
    criterion: "SHORTEST_DISTANCE",
    meters: 1000,
    minutes: 6,
  };
  render(
    <PlannerPresenter
      {...controls}
      results={[
        route,
        { ...route, criterion: "FASTEST_TIME", meters: 1500, minutes: 2 },
      ]}
    />,
  );
  screen.getByText("1.00 km");
  screen.getByText("2.0 min");
});
it("presents register totals without inventing history", () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  render(
    <MemoryRouter>
      <DashboardPresenter
        entries={[]}
        stats={{
          fields: 10,
          hectares: 1200,
          nodes: 25,
          edges: 32,
          meters: 50000,
          routes: 0,
          averageMeters: 0,
          averageMinutes: 0,
          distribution: { HIGHWAY: 4 },
        }}
      />
    </MemoryRouter>,
  );
  screen.getByText("10 registered fields");
  screen.getByText("50.00 km");
  screen.getByText(/No saved routes/);
  vi.unstubAllGlobals();
});
