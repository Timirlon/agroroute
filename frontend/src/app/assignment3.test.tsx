import { beforeEach, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import {
  MemoryRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { Provider } from "react-redux";
import { Session, type Role } from "../features/auth/session";
import {
  ProtectedRoute,
  Authentication,
  AccountForm,
} from "../features/auth/Auth";
import { search } from "./reads";
import { store } from "./store";
import Detail from "../features/route-optimization/Detail";
import { HistoryTable } from "../features/route-optimization/History";
import type { Entry } from "../shared/types";
// Node Request rejects jsdom signals from a different realm.
beforeEach(() => {
  vi.stubGlobal(
    "Request",
    class {
      headers = new Headers();
      url: string;
      constructor(url: URL, options: RequestInit) {
        this.url = url.href;
        Object.assign(this, options);
      }
      method = "GET";
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  store.dispatch(search.reset());
});
it.each(["USER", "MANAGER", "ADMIN", null] as const)(
  "protects planner for %s",
  (role) => {
    render(
      <Session.Provider
        value={role ? { username: "demo", role: role as Role } : null}
      >
        <MemoryRouter initialEntries={["/planner"]}>
          <Routes>
            <Route element={<ProtectedRoute roles={["ADMIN", "MANAGER"]} />}>
              <Route path="planner" element={<>allowed</>} />
            </Route>
            <Route path="403" element={<>denied</>} />
            <Route path="login" element={<>login</>} />
          </Routes>
        </MemoryRouter>
      </Session.Provider>,
    );
    screen.getByText(!role ? "login" : role === "USER" ? "denied" : "allowed");
  },
);
it("restores a signed-in session", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        Response.json({ username: "manager", role: "MANAGER" }),
      ),
  );
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<Authentication />}>
          <Route element={<ProtectedRoute />}>
            <Route index element={<>restored</>} />
          </Route>
        </Route>
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByText("restored");
});
it("reports failed login", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(Response.json({ token: "token" }))
      .mockResolvedValueOnce(new Response(null, { status: 401 })),
  );
  render(
    <MemoryRouter>
      <AccountForm />
    </MemoryRouter>,
  );
  fireEvent.submit(screen.getByRole("button").closest("form")!);
  await screen.findByText(/Invalid username/);
});
it("ignores late successes and failures", () => {
  let state = search.reducer(undefined, search.load.pending("old", "a"));
  state = search.reducer(state, search.load.pending("new", "ab"));
  state = search.reducer(state, search.load.fulfilled([2], "new", "ab"));
  state = search.reducer(state, search.load.fulfilled([1], "old", "a"));
  state = search.reducer(state, search.load.rejected(Error(), "old", "a"));
  expect(state.data).toEqual([2]);
  expect(state.status).toBe("success");
});
it("suppresses duplicates and aborts fetch", async () => {
  const fetcher = vi.fn(
    (req: Request) =>
      new Promise((resolve) => req.signal.addEventListener("abort", resolve)),
  );
  vi.stubGlobal("fetch", fetcher);
  const task = store.dispatch(search.load("one"));
  await store.dispatch(search.load("one"));
  expect(fetcher).toHaveBeenCalledTimes(1);
  task.abort();
  await task;
  expect(fetcher.mock.calls[0][0].signal.aborted).toBe(true);
  expect(store.getState().search.status).toBe("idle");
});
const entry = {
  id: 42,
  created: "2024-01-01",
  synthetic: false,
  route: {
    edges: [],
    geometry: { type: "LineString", coordinates: [] },
    nodes: [],
    origin: "East",
    destination: "Farm",
    meters: 1000,
    minutes: 3,
    criterion: "FASTEST_TIME",
  },
} as Entry;
it("loads a dynamic ID and retries after failure", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(Response.json(entry));
  vi.stubGlobal("fetch", fetcher);
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/history/42"]}>
        <Routes>
          <Route path="/history/:id" element={<Detail />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  screen.getByRole("progressbar");
  fireEvent.click(await screen.findByText("Retry"));
  await screen.findByText("East to Farm");
  expect(fetcher.mock.calls[0][0].url).toMatch(/history\/42$/);
});
function Controls() {
  const go = useNavigate(),
    here = useLocation();
  return (
    <>
      <button onClick={() => go(-1)}>Back</button>
      <output>{here.search}</output>
      <HistoryTable entries={[entry]} />
    </>
  );
}
it("restores history from URL and back navigation", async () => {
  render(
    <MemoryRouter initialEntries={["/history?q=East&sort=time&source=saved"]}>
      <Controls />
    </MemoryRouter>,
  );
  expect((screen.getByLabelText("Sort by") as HTMLSelectElement).value).toBe(
    "time",
  );
  fireEvent.change(screen.getByLabelText("Criterion"), {
    target: { value: "SHORTEST_DISTANCE" },
  });
  screen.getByText("No matching routes");
  screen.getByText(
    "?q=East&sort=time&source=saved&criterion=SHORTEST_DISTANCE",
  );
  fireEvent.click(screen.getByText("Back"));
  await screen.findByText(/1 routes/);
});
