# Architecture guide

The unit of change in the client is a workflow. See [Mermaid source](architecture-diagram.mmd). Arrows show use or data flow, including component props. Infrastructure connects modules without making one screen own another screen's state.

## Composition and boundaries

- `main.tsx` injects the store, Material UI theme and browser history. `App.tsx` defines six URLs, lazy imports and a Suspense boundary. It injects GisMap into Planner through a ComponentType<MapProps>. A component with the same contract can substitute for the map in a presentation test.
- `app/store.ts` installs a single API reducer and middleware alongside selection, map preferences and notices. Features import Root as a type. The store imports leaf slice files only. Endpoint injection occurs as feature modules load.
- `app/useGeography.ts` joins two feature queries. Fields, Planner and GisMap consume this hook. Shared code imports no features. The hook lives above shared because it knows both endpoint modules.
- `features/gis-map/Map.tsx` reads geography, layer preferences, field selection and local tile failure state. MapPresenter draws the objects. Fit synchronizes Leaflet's imperative viewport with coordinates and container resizes. Selection can be cleared by clicking the active field. Routes take framing priority. Failed tiles unmount the tile layer. Toggle OpenStreetMap off and on to retry.
- `features/fields/Fields.tsx` owns dialog and draft lifetimes. Locate selects an ID, enables field rendering and navigates. Editing starts with an open vertex array. Saving closes it once. Undo and Clear support redrawing. Area is entered independently. Access IDs bind to graph gates, with no automatic snapping.
- `features/road-network/Roads.tsx` presents the network query in two tables. The GIS inspection view reads the same cache key.
- `features/route-optimization/Planner.tsx` prepares a Trip, owns control values and uses RTK Query's mutation result. PlannerPresenter emits typed changes and renders busy, error or comparison states. Changing a control resets obsolete results. HistoryTable is a prop-only export reused by Dashboard.
- `features/dashboard/Dashboard.tsx` coordinates statistics and history queries. DashboardPresenter derives chart series from supplied entries. The dashboard imports a route query hook and a table, never the planner container.
- `features/notifications/state.ts` handles explicit successes and rejected API mutations. The shell hosts feedback across navigation. Failed reads render shared Status with Retry.

## Consistency and dependencies

The API base path is /api. During development Vite forwards it to loopback. The Fields tag covers the register, History covers snapshots and Stats covers aggregates. Field writes invalidate Fields and Stats. Both route writes invalidate History and Stats. Active subscriptions refetch. Subsequent navigation requests invalidated data. Map preferences, selected ID and messages have independent lifetimes. Drafts stay local. No persistent Redux copy of records is maintained.

The server exposes a single controller. Bean validation precedes dispatch. FieldService owns geometry and gate validation. Routing resolves endpoints, requests a graph from GraphBuilder, invokes Dijkstra and stores JSON snapshots through the Json mapper. A comparison runs within one transaction. Network responses reuse simple scalar JPA road objects with no lazy relationships. Plot, Trip, Result, Entry and Stats are records. Errors maps missing resources to 404 and malformed requests or infeasible paths to 400. Seed reads demo.json once when there are no road nodes. Tests override the datasource.

## Change scenarios

A new measure requires a server weight definition, request enum, UI option and tests. Graph traversal and map geometry can remain stable for additive nonnegative weights. A new tile source changes map presentation and attribution. A new persistence engine primarily affects repositories, configuration, data migration and spatial validation. Snapshot schema changes need a migration plan. This separation is partial by design. Field selection and layer actions are small shared feature contracts, and dashboard history depends on the route result schema.