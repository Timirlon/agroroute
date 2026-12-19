# AgroRoute — GIS-Based Agricultural Transport Logistics System

**Master's assignment**  
Design and Implementation of a Modular Frontend Application Architecture

**Dissertation context**  
Geoinformation Methods for Optimizing Inter-Field Transport Logistics from Major Highways  
Геоинформационные методы оптимизации межполевой транспортной логистики от магистральных автодорог

## 1. Introduction and dissertation relevance

Agricultural transport planning connects two kinds of spatial information. A field occupies an area, while a vehicle travels along a connected sequence of road segments. A point on the nearest boundary may be separated from a road by a drainage ditch or fence. Even when a gate is accessible, the shortest approach can include slow surfaces. These observations motivate a prototype that makes entry points and road costs explicit and allows a user to inspect how route selection changes under different objectives.

The engineering question concerns the frontend. Can a field register, map, routing interface and analytical dashboard share information without becoming a single component with intertwined event handling? The question has practical significance for a dissertation project. A researcher may need to revise the cost model while retaining the interface used for inspection. A later experiment might replace the field dataset or change the visual encoding. An architecture that isolates these changes reduces the number of assumptions that must be revisited during each experiment.

AgroRoute implements a vertical workflow from field definition through route calculation to historical comparison. Its synthetic dataset is positioned approximately in the Akmola region of Kazakhstan. The geographic context supports a repeatable classroom demonstration. The project provides no evidence about actual road condition, travel speeds or transport efficiency in that region. Establishing external validity would require independent observations and a sampling methodology.

## 2. Functional requirements and scope

The first requirement is spatial inspection. Users must be able to distinguish parcels, roads, gates and intersections, inspect object properties, and compare routes in a common coordinate frame. Zoom, pan, layer visibility, explicit attribution and vector rendering during tile failure support this task. The map uses OpenStreetMap for context. Routing is performed exclusively on the local demonstration graph.

The second requirement is the maintenance of field records. A field has an identifier, name, description, area, polygon and gate reference. A user can inspect, add, modify, locate and delete a record. The editor accepts a single exterior ring. The area is an independently supplied attribute in hectares. A party supplying a future dataset would need to specify whether reported area describes cadastral area, cultivated area or a geometric estimate.

The third requirement concerns reproducible decisions. A user chooses a highway access point or field as origin, chooses a destination field, then requests a distance optimum, a time optimum or both. The system retains the ordered path and both costs for each successful calculation. A road inspection screen exposes the assumptions behind those costs. Analytics summarize the current register and previous decisions. A failed request must be distinguishable from a successful trip of zero length.

The application runs locally in one browser and one Spring Boot process. Road editing, authentication, dispatch scheduling and live vehicle tracking lie outside the assignment. This scope permits detailed treatment of state ownership and spatial representation without assuming a production operating environment.

## 3. Modular frontend architecture

The source tree is organized around user capabilities. The fields feature contains its API endpoints, selection reducer and editing workflow. The mapping feature contains Leaflet presentation and layer preferences. Road network inspection exposes a network query. Route optimization owns calculation and history contracts. The dashboard owns the statistics endpoint and visual summaries. A smaller notifications module supplies operation feedback. The application layer composes these units through routing, providers and typed dependencies.

This arrangement separates three kinds of reuse. Shared types describe contracts such as a RoadNode or a Result represented by the frontend Route type. Shared infrastructure supplies the API base query and a status component. Cross-feature orchestration occurs in explicit imports and composition. For example, the geography hook combines two query hooks. Placing it in the application layer acknowledges knowledge of the field and network features. Placing it under shared would introduce an upward dependency from general infrastructure to specific workflows.

The shell defines six navigation destinations because saved history has a dedicated screen within the optimization feature. Page components are loaded lazily. The planner receives a reference to a map component whose public input is an optional array of routes. The shell binds that reference to GisMap. The planner can therefore present its own controls without importing the Leaflet implementation. Some dependencies remain deliberate. The dashboard reuses the history query and table, and field location uses a map preference action. These narrow interfaces should be reviewed if the application later splits into independently maintained packages.

The value of this design can be examined through a change scenario. Suppose a new road surface must be represented. The domain enum, data mapping, visual style and seed or import rules require review. The shortest-path loop continues to operate on weights, while the field editor and notifications retain their existing responsibilities. A different routing algorithm can return the same result contract. These claims concern the scope of code changes and do not imply measured productivity gains.

## 4. Component design patterns

React provides a declarative way to construct a view from state and explicit component inputs [1]. This is useful for a screen where forms, calculated metrics and geometry must agree. Its flexibility also creates a design obligation. Without a convention for ownership, several components can maintain conflicting versions of the same selection. External libraries introduce additional complexity because a map has mutable viewport state and an imperative API.

Three workflows explicitly use Container/Presenter separation. GisMap obtains network and field data, reads Redux preferences and binds selection callbacks. MapPresenter receives the renderable values. A small Fit component uses the Leaflet instance to adjust the viewport after geometry changes. This confines the imperative operation to the rendering boundary. A tile failure changes local display state and leaves the vector features available.

Planner owns origin and destination choices and the lifecycle of a calculation. PlannerPresenter receives the form values, pending flag, possible results and typed callbacks. A test can supply two fixed results and check units and text without creating a map or issuing a request. Dashboard coordinates two read operations. DashboardPresenter converts the supplied statistics and history into cards, a surface distribution and grouped comparisons. Its chart calculations are presentation transformations. The persistent totals come from the server.

This pattern has costs. Each boundary requires a prop contract. Splitting every button into a stateful wrapper and a visual child would add files and navigation overhead. The road tables therefore use a compact read component, while the field dialog encapsulates its temporary editing state. The criterion for separation is whether a component combines independently changing responsibilities that benefit from isolated testing.

## 5. Implementation and validation

The client uses strict TypeScript, Vite, React Router, Material UI, React Leaflet and Recharts. TypeScript checks component inputs and expected response shapes during development. Network responses still arrive at runtime, so shared interfaces alone cannot enforce the Java contract. Integration tests and browser exercises complement static checking. Material UI supplies form controls, dialogs and feedback primitives. CSS grid supports a desktop sidebar, paired chart cards and a vertically stacked layout at smaller widths.

The Java 21 server uses Spring Web for HTTP mapping, validation annotations on request records and Spring Data JPA for persistence. Constructor injection makes service dependencies visible. A file-backed H2 database retains local changes. The test configuration uses an in-memory database. The seed resource separates geographic observations from the code that initializes repositories. Initial loading depends on the absence of road nodes, which prevents intentional deletion of all fields from repopulating the register on restart.

FieldService verifies a single closed ring, finite positions, coordinate ranges, distinct vertices, nonzero area and segment crossings. It checks the referenced node type. The editor supports undoing vertices and redrawing a boundary. A limit of 500 unique vertices bounds the pairwise intersection check. This simple planar test suits small local examples. It does not establish cadastral correctness or consistency with neighbouring properties.

Routing resolves names and node IDs, calls the graph builder and stores each response as a snapshot. This allows a historical trip to retain its original field name after a rename. The trade-off is duplication of road attributes in saved JSON. If the schema evolves, older snapshots will need compatible readers or migration. A comparison is transactional so the user does not receive half a saved pair after an exception.

## 6. State management and asynchronous operations

The design assigns state by lifetime. A half-drawn polygon belongs to a dialog. Layer visibility and the selected field ID must survive navigation within a session, so they belong to Redux slices. Redux Toolkit centralizes these transitions and makes actions observable. This helps explain how clicking Locate affects the map without maintaining a direct reference to a mounted map instance. The additional store configuration would have little value for a dialog's temporary vertex list.

RTK Query supplies one server-state cache. Feature modules inject their own endpoint definitions. A subscription to the same query and arguments can reuse existing data. Tags express dependencies between successful writes and subsequent reads [2]. Field mutations invalidate the register and statistics. Route mutations invalidate history and statistics. The planner displays results from its mutation hook, and the map receives those results through composition. No second collection of server records is synchronized by reducers.

Consider a comparison request. The planner disables submission, sends one JSON request and presents progress. The server calculates both paths and persists them. On completion, the form presents the two metric sets. The map frames their combined geometry. The notification slice supplies success feedback. An active dashboard subscription would refetch invalidated data. When the dashboard is unmounted, navigation back requests current results. Changing a control clears an obsolete comparison.

There are limitations to automatic cache management. Omitting a tag can leave stale data. Invalidating too broadly causes redundant requests. A network timeout after a committed calculation can lead to a duplicate history entry on retry because the endpoint has no idempotency key. Read failures expose Retry, and mutation errors preserve the user's ability to correct inputs. Future multi-user use would also require a concurrency policy for field updates.

## 7. GIS and route optimization methodology

GeoJSON positions follow longitude then latitude [3]. Leaflet's array-based position APIs expect latitude then longitude. Explicit conversion occurs at rendering and editing boundaries. GeoJSON polygons are handed directly to the GeoJSON layer. Mixing those conventions can move valid data far outside the study area while passing a numeric range check. A known seed location and an end-to-end inspection therefore add value beyond schema validation.

Leaflet supports tiled basemaps and interactive vector objects with relatively little application code. Its layering model fits small datasets and allows the road network to remain visible offline when the local services are running. Large vector collections would require attention to rendering, generalization and spatial filtering. External tiles also introduce availability and usage constraints. No tile archive is bundled.

The synthetic graph contains 25 nodes, 32 edges and ten parcels. A Haversine calculation converts the angular separation of adjacent endpoints to spherical distance. The assumed Earth radius is 6,371,000 metres. Each edge receives a travel time in minutes equal to 0.06 times its distance in metres divided by speed in kilometres per hour. This assumes uniform motion and ignores delays. Two-way edges create two directed arcs, while the network length counts the physical edge once.

Dijkstra's algorithm uses tentative costs, a minimum priority queue and predecessor records [4]. All admissible weights are nonnegative. When the destination is extracted with its current best cost, the path can be reconstructed. Stale queue entries are skipped. The same traversal supports both criteria. The method is transparent and needs no heuristic calibration. Its main drawback for a large geographic network is exploration in directions that do not approach the target.

The demonstration from West interchange to Birch field produces approximately 4.45 kilometres in 19.96 modelled minutes under the distance objective and 8.58 kilometres in 8.83 modelled minutes under the time objective. The additional distance permits use of faster assumed links. The example was constructed to exhibit this difference. It cannot estimate the frequency or size of such effects in an observed population.

A future A* implementation could prioritize accumulated cost plus an admissible estimate of remaining cost [5]. A spherical direct distance can serve as a lower bound if network distances respect that metric. For time, the distance bound could be divided by a valid upper bound on speed with consistent units. Imported data may violate those assumptions. A comparison should first verify equivalent optimum costs, then measure visited vertices and execution time on the same queries.

## 8. Architectural comparison

A traditional layer-based frontend might place every component in one directory, every API call in another and every reducer in a third. This gives a clear inventory by technology. A developer standardizing request behavior can inspect a single service layer. In a small application the layout is easy to explain. Its disadvantage appears when a change to one business workflow crosses several distant directories and ownership becomes unclear.

A feature-based layout groups most related changes and tests. It supports page-level code splitting and makes the vocabulary of the user interface visible in the project tree. It can also encourage duplicate utilities and accidental dependencies between siblings. AgroRoute combines vertical features with a small shared layer. One API instance enforces common transport behavior. Explicit imports expose remaining coupling. A larger team could formalize those contracts through public exports and dependency checks.

The comparison is qualitative. The project has no controlled observations of development time or defect rate under an alternative architecture. A useful future evaluation would assign equivalent maintenance tasks to both layouts, record files changed, identify dependency cycles and compare regression coverage. The current evidence consists of executable interfaces and tests that isolate selected responsibilities.

## 9. Scalability, evaluation and future research

Deterministic tests check both objectives, directionality, disconnected nodes, invalid inputs and a common origin and destination. A service test uses Mockito to isolate an invalid access reference. A Spring MVC workflow exercises seeding, comparisons, history and aggregate updates. Frontend tests exercise reducers, pending and failure states, callback behavior and presenter output. Browser checks cover the integrated workflow with external tiles blocked. These checks establish examples of software behavior. They provide no estimate of field accuracy or production throughput.

Each calculation currently rebuilds the graph. History retrieval loads complete snapshots and the dashboard aggregates full collections. A larger experiment should evaluate versioned graph reuse, paginated history, database aggregation and spatial indexes. PostgreSQL with PostGIS could store validated geometries and support proximity queries. Importing OpenStreetMap roads would require resolving intersections, access tags, one-way restrictions and missing farm tracks. Satellite imagery might support independent inspection of candidate roads and field outlines, subject to acquisition dates, licensing and ground verification.

Subsequent research should distinguish road surface category from observed quality. Seasonal accessibility may change graph connectivity. Vehicle mass, width and turning restrictions may eliminate individual arcs or require state that includes the previous segment. Fuel consumption would require calibrated models for load, gradient and speed. A multi-criteria experiment could compare Pareto-efficient alternatives after specifying units and decision preferences. These extensions are proposals. The delivered application optimizes one additive objective at a time.

## 10. Conclusion and references

AgroRoute demonstrates how a spatial decision can travel through a modular application from a typed control to a graph calculation, a rendered path and a persistent analytical record. Its most important boundary is the separation of geographic presentation, route computation and server-state ownership. The controlled example supports software verification and classroom explanation. The next scientific step is to validate inputs and predictions against independently collected transport data.

1. React. [Thinking in React](https://react.dev/learn/thinking-in-react).
2. Redux Toolkit. [Automated Re-fetching](https://redux-toolkit.js.org/rtk-query/usage/automated-refetching).
3. Butler, H. et al. (2016). [The GeoJSON Format, RFC 7946](https://www.rfc-editor.org/rfc/rfc7946).
4. Dijkstra, E. W. (1959). [A Note on Two Problems in Connexion with Graphs](https://doi.org/10.1007/BF01386390). Numerische Mathematik, 1, 269–271.
5. Hart, P. E., Nilsson, N. J., and Raphael, B. (1968). [A Formal Basis for the Heuristic Determination of Minimum Cost Paths](https://doi.org/10.1109/TSSC.1968.300136). IEEE Transactions on Systems Science and Cybernetics, 4(2), 100–107.