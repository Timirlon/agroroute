# AgroRoute — GIS-Based Agricultural Transport Logistics System

Local master's project for **Design and Implementation of a Modular Frontend Application Architecture**.

Dissertation topic — *Geoinformation Methods for Optimizing Inter-Field Transport Logistics from Major Highways*  
Геоинформационные методы оптимизации межполевой транспортной логистики от магистральных автодорог

AgroRoute maps synthetic parcels, supports field CRUD with polygon editing, inspects a directed road graph, and computes distance and time optima from highways or other fields. Route snapshots feed history and an analytical dashboard. **All parcels, network features and speeds are synthetic.** OpenStreetMap tiles provide context only.

## Assignment 3

See [startup and verification](docs/assignment-3/verification.md), [demo accounts](docs/assignment-3/role-permissions.md) and [technical report](docs/assignment-3/technical-report.md). Sign in with the demo profile.

## Requirements

Use JDK 21 with JAVA_HOME and java on PATH, Node.js 22.13+ or 24 LTS with npm, and a current browser. Maven Wrapper downloads Maven 3.9.11. Initial package downloads require internet access. Leave ports 8080 and 5173 free. Start both terminals in the repository root.

## Windows PowerShell

Terminal 1

```powershell
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=demo"
```

Terminal 2

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

## Linux

Terminal 1

```bash
cd backend
chmod +x mvnw
./mvnw spring-boot:run "-Dspring-boot.run.profiles=demo"
```

Terminal 2

```bash
cd frontend
npm install
npm run dev
```

Open [AgroRoute](http://localhost:5173) after both services start. Stop each with Ctrl+C. The backend listens on IPv4 loopback. Vite forwards /api to [the server](http://127.0.0.1:8080/api/dashboard/statistics). A static deployment needs an equivalent proxy. The local preview can be started with `npx vite preview` after building, on port 4173.

## Demonstration

1. Inspect the dashboard, then GIS Map. Click features for properties. Click a selected field again to clear focus. Toggle OpenStreetMap off for a vector-only display. A failed tile also switches to local vectors.
2. In Agricultural Fields, click a name for details or Locate to zoom. New field and Edit support map clicks, Undo and Clear. Zoom in on a gate, select the access point and click at least three distinct vertices. Saving closes the polygon. Supply area in hectares separately.
3. Check edge speeds and direction arrows in Road Network.
4. In Route Optimization, choose West interchange → Birch field and compare. The seed yields about 4.45 km / 19.96 min and 8.58 km / 8.83 min. These are model outputs. To plan between fields, choose a field from the origin list.
5. Expand a Route History row to inspect its node sequence. A comparison adds two calculations. Return to Dashboard to inspect refreshed statistics.

The initial Akmola example contains 10 fields, two highway entrances, 25 nodes, 32 edges, four surfaces and one one-way edge. Seed data live in `backend/src/main/resources/demo.json`. Haversine lengths are computed on first startup. File-based H2 persists under `backend/data/` when started as above. Seed changes do not overwrite an existing network. To start a separate fresh demonstration, stop the backend and move the data directory to a safe backup location before restarting.

## Architecture and stack

| Directory | Responsibility |
|---|---|
| frontend/src/app | Redux store and combined geography hook |
| frontend/src/features | GIS, fields, roads, planner and history, dashboard, notifications |
| frontend/src/shared | RTK Query base API, types, helpers, request status |
| frontend/src/App.tsx and main.tsx | Lazy React Router pages, dependency injection and providers |
| backend/src/main/java/org/agro | Spring MVC controller, validation, services, repositories, DTOs, mapper and graph algorithm |
| backend/src/test | JUnit, Mockito and Spring MockMvc tests with in-memory H2 |
| docs | Technical report, architecture, API, algorithm and oral defense |

The frontend uses React 18, strict TypeScript, Vite, Redux Toolkit, RTK Query, Material UI, Leaflet, React Leaflet and Recharts. The GIS, planner and dashboard use containers and typed presenters. Redux slices hold UI choices, while RTK Query caches shared data and thunks handle field matches and individual route reads. Spring Boot 3.5, Spring Web, Bean Validation and Spring Data JPA provide a single local REST service. Dijkstra uses a priority queue and an adjacency list, independently of Spring and persistence access.

## Verification

From the repository root after installing frontend dependencies, run the following on Linux.

```bash
cd backend
./mvnw clean verify
cd ../frontend
npm run typecheck
npm run lint
npm test
npm run build
```

On Windows PowerShell use

```powershell
cd backend
.\mvnw.cmd clean verify
cd ..\frontend
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

Stop running packaged JARs before cleaning on Windows. Maven verify includes tests and packaging. Frontend tests use Vitest, jsdom and React Testing Library. The production output is frontend/dist. Use `npm ci` for a lockfile-based clean installation.

## Scope and limits

This local prototype uses Spring Security sessions and in-memory accounts. Keep it on loopback. Field geometry supports one simple ring, with no cadastral checks, gate snapping or area derivation. The road graph is read-only. History is unpaginated and estimates assume constant speeds. Repeated requests create additional records. No real road import, seasonal conditions, live traffic, fuel model or vehicle constraints are included. Offline mode still requires the local services and installed dependencies.

## Documentation

- [Architecture and dependency directions](docs/architecture.md)
- [Mermaid diagram source](docs/architecture-diagram.mmd)
- [REST contracts and example requests](docs/api.md)
- [Routing method](docs/algorithm.md)
- [Technical report and references](docs/technical-report.md)
- [Oral defense script](docs/defense-script.md)
## Assignment 2

The original setup above uses the ordinary H2 database. The following PowerShell experiment uses a separate persistent file and the same API. Use JDK 21, Node 24 and installed Chrome. Start from the repository root in two terminals.

```powershell
Set-Location backend
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=benchmark"
```

Wait for startup and seeding. Restarting fills only missing synthetic slots. Leave backend/data/assignment2.mv.db unchanged during comparison. Stop with Ctrl+C and omit the profile to resume ordinary use.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build:both
node benchmark.mjs
```

The automated comparison needs port 4173 free. For manual production profiling run **npm.cmd run preview -- --mode baseline** or **npm.cmd run preview** (optimized), one at a time. Open http://127.0.0.1:4173/history. For React DevTools use **npm.cmd run dev:baseline** or **npm.cmd run dev** on port 5173. Use localhost if Vite binds to IPv6. Production output lives under frontend/dist/baseline and frontend/dist/optimized. The default build produces optimized only.

See the [profiling steps](docs/assignment-2/performance-analysis.md), [results](docs/assignment-2/benchmark-results.md), [report](docs/assignment-2/technical-report.md), [strategies](docs/assignment-2/optimization-strategies.md) and [defense](docs/assignment-2/defense-script.md).
