# AgroRoute | Performance profiling and optimization

Assignment 2 · Technical report

## 1. Research question and scope

AgroRoute helps a user compare agricultural transport routes. The planner uses a road graph, estimates travel time and saves route snapshots. The history page answers a different question from the planner. A user can inspect the results of previous calculations without running the solver again. As that collection grows, presenting existing answers becomes a significant workload in its own right.

This study asks how much work the browser can avoid when a user opens history, searches by endpoint and reorders a large result set. It separates two opportunities. A visit to history needs only a subset of the application code. Once the data arrives, a reader can see only a small subset of the rows at once. Loading code on demand addresses the first opportunity. Limiting mounted rows addresses the second.

The comparison uses two builds from the same source tree. Assignment 1 already provided dynamic imports, a Suspense boundary and a conventional saved-route table. The eager build, synthetic records, search controls and repeated derivation during rendering are experimental choices introduced in Assignment 2. The baseline describes a control condition. Its measurements do not establish how the original application performed.

The primary outcomes are JavaScript size, elapsed time to a populated history viewport, interaction response and document size. The experiment holds the route payload constant. It preserves the Spring Boot service, the existing REST path, the GIS views, the dashboard, navigation and the Dijkstra implementation. No change in route quality is expected or claimed.

The strongest result concerns the amount of mounted content. With 5,000 logical entries, the optimized table initially mounted 16 data rows. The median distance-sort interval dropped from 1,237.5 to 33 ms. Both observations come from production builds. Interpreting their relationship requires distinguishing array sorting from the subsequent work of presenting the new order.

<div style="break-after:page"></div>

## 2. Constructing a repeatable workload

The benchmark profile selects a separate file-backed H2 database under backend/data. An ordinary launch continues to use the original database. This separation serves two purposes. It protects a user's saved routes and prevents unknown historical activity from changing the benchmark size. The application can still save new routes in benchmark mode. The measurement program rejects a mixed dataset to make accidental changes visible.

BenchmarkSeeder runs as a transactional startup runner. An index from zero through 4,999 determines each snapshot. The remainder after division by 50 selects a depot. Integer division by 50 selects a field. Together these rules enumerate 50 by 100 endpoint combinations. Even and odd indices produce equal criterion groups. The first timestamp is midnight UTC on 1 January 2024 and subsequent timestamps advance by one hour. Distances vary with the coordinate offset, and speed varies over a bounded sequence. Estimated minutes follow from distance and speed.

Each snapshot includes two synthetic nodes, one edge and a LineString. The service serializes the existing Result structure using the application's JSON mapper. The synthetic graph objects live inside the snapshot. They never enter the active road graph. This design provides inspectable detail and a consistent payload size while avoiding thousands of solver calls during startup. It also limits external validity. Real paths may have many more vertices and a wider range of endpoint lengths.

The entity has a nullable unique slot. User calculations leave the slot empty. On startup a projection retrieves occupied slots and the runner saves only missing indices. A second launch can therefore leave the existing records intact. Database-generated IDs can differ across databases, so both builds use one running service. The history DTO exposes a boolean marker and the UI labels generated records even in the compact dashboard preview.

The backend test creates an existing record, runs the seeder twice and checks preservation, total count and selected decoded values. The Chrome harness additionally compares the response text digest from each preview with a reference read from Spring Boot. Equal counts alone would miss substitutions or differences in ordering. Digest equality gives a stronger check on the actual inputs consumed in these runs.

<div style="break-after:page"></div>

## 3. Rendering and state management

Both builds mount the same history container. RTK Query fetches the route array and handles invalidation after calculations. Search text, criterion, source and ordering belong to this view. A user's expansion choices are kept in a set of IDs within Results. This placement lets a row disappear from the viewport and later recover its open state. Map preferences and notifications retain their existing Redux ownership.

A shared derivation trims the query, normalizes its case and tests the origin and destination. It combines this predicate with the source and criterion selections. Filtering creates a new array before sorting so the cached API response remains unchanged. Distance and time comparisons use numeric values. Equal values fall back to descending ID, which also defines the recently saved ordering. The summary accumulates distance and minutes over the complete filtered set. Empty results receive a message instead of invalid averages.

The baseline invokes this function during each Results render. Opening a single row can repeat a scan, order the matches, compute the means and create thousands of React elements. The optimized version wraps the derivation in useMemo with the entry array and control values as dependencies. An expansion or scroll can reuse the same result. A different query still incurs a linear scan. Ordering m matches generally requires work on the order of m log m comparisons.

TanStack Virtual uses a scroll container with a maximum height of 520 pixels. A 52-pixel estimate supplies initial positions. Measurement refs allow an expanded row to occupy additional height. Spacer rows above and below the rendered range represent omitted content. Six extra rows on each available side help absorb small scroll movements. The initial window has no preceding items, explaining why the measured count need not match a window halfway down the list.

React.memo wraps only the optimized data row. The filtered array retains references to the original entries. The toggle callback uses a functional update and keeps its identity across renders. The virtual key callback returns the database ID. When a retained row has unchanged props React can reuse it. Position changes still require updates to measurement indices. These details explain why memoization complements virtualization and why a changing sort order can still produce useful render work.

<div style="break-after:page"></div>

## 4. Loading and experimental method

The Vite configuration resolves two imports differently in baseline mode. One selects the eager page exports and one selects the full table. The optimized mode uses the dynamic page exports and virtualized Results. This build-time choice avoids shipping a runtime selector with both implementations. A shared Suspense boundary keeps navigation visible and gives the progress indicator an accessible label.

The existing manual groups distinguish Leaflet, charts and Material UI. Explicit chunk membership reduces the risk that shared dependencies are pulled into an unrelated group. Leaflet styles now enter through the map and field pages. The dashboard needs Recharts when selected, including on a visit to the root URL. For this reason the loading comparison uses a direct visit to /history. It does not claim that a visit to the dashboard avoids the chart library.

The analysis script walks each manifest from index.html. It visits static imports recursively and counts every file once. A second pass includes the history module and its static dependencies. This distinction matters because a small entry file can still import large shared chunks. The optimized shell totaled 506,932 bytes, while the direct history graph totaled 526,063 bytes. The eager graph totaled 1,104,425 bytes in both cases. The optimized history list excluded the chart and Leaflet JavaScript groups.

Browser observations used installed Chrome in headless mode through Playwright Core. Each trial received a new context with the same viewport, language and time zone. Both variants used the same preview port, browser process and backend. The order alternated within successive pairs. A reference request warmed the API before comparisons. The reported series was run after build and test processes completed.

The interaction timer starts before changing the control and ends at the second animation-frame callback. This permits the browser to present an intermediate frame and includes scheduling delay. A single search event represents pasting a query. Clearing that query restores all records before distance sorting. The harness verifies the resulting count and first ID, then selects a criterion, expands a route and scrolls to the final matching row. These checks guard against reporting a speedup caused by an empty or incomplete view.

<div style="break-after:page"></div>

## 5. Findings and interpretation

The [comparison table](benchmark-results.md) contains all observations. Each browser statistic uses the middle of three values for its variant. For a lower-is-better measure the reduction is the difference between baseline and optimized divided by baseline, multiplied by 100. For example, the search interval fell by 134.2 ms from a baseline of 166 ms, giving an 80.84% reduction.

| Outcome | Eager full table | Lazy virtual table |
|---|---:|---:|
| Direct history JavaScript, gzip bytes | 329,002 | 170,891 |
| First contentful paint | 508 ms | 436 ms |
| Populated viewport | 2,914.4 ms | 1,428.2 ms |
| Search | 166 ms | 31.8 ms |
| Distance sort | 1,237.5 ms | 33 ms |
| Document nodes | 100,157 | 475 |

First contentful paint and readiness capture different stages. A heading or loading indicator can appear while the history request is outstanding. Median first paint improved by 72 ms. Median time to populated rows improved by 1,486.2 ms. Backend access, JSON handling, React rendering, layout and observation overhead all contribute to readiness. The experiment does not allocate that saving to individual stages.

The search term Depot 1 matches depot 1 and depots 10 through 19. Each occurs for 100 destinations, giving 1,100 results. The full table must remove much of its previous content. In the optimized version only a small visible selection changes. Distance ordering presents another workload. The array still contains all 5,000 records, but the baseline must reconcile a large reordered tree. The much smaller optimized tree is consistent with the large measured saving.

Element counts reinforce this interpretation. The document contained 45,108 elements in the baseline and 254 in the optimized build. Counting text and other nodes as well produced the higher totals in the table. Neither count measures retained JavaScript heap. The two optimized interaction medians near 33 ms also reflect the two-frame stopping rule. They cannot establish an exact CPU cost or React commit duration.

<div style="break-after:page"></div>

## 6. Limitations, verification and conclusion

The experiment changes page loading and rendering together. It answers whether the combined implementation helps this workload. Estimating the marginal contribution of each technique would require additional controls, such as holding loading constant while switching only the table. The manifest comparison directly supports a change in code volume. It cannot predict a user's download time without a network model and actual response encoding.

Three trials reduce the influence of a single unusual result but provide little information about tail latency. Baseline readiness ranged from 2,794.8 to 3,272.2 ms. Optimized readiness ranged from 1,352 to 1,668.8 ms. The local service, short synthetic paths and desktop viewport limit generalization. Slower devices and larger route geometries could shift the bottleneck toward parsing or memory pressure.

The client retains the full API result, an array of matching references, expansion IDs and virtual measurements. Fewer mounted nodes should reduce pressure on browser layout structures, but a heap reduction remains unverified. Virtualization also adds code, requires stable identity and complicates printing, browser find and keyboard traversal. Application search reaches offscreen records. Users relying on sequential assistive navigation may need a paginated alternative. Expanding long routes and changing zoom levels warrant additional cross-browser testing.

Verification included nine backend tests and seven frontend tests, TypeScript checking, ESLint and two production builds. The automated browser series exercised the same REST data in both variants. React DevTools component durations, Chrome Performance panel traces and Lighthouse scores remain uncollected. The [measurement protocol](performance-analysis.md) specifies the separate sessions required to obtain them. Browser timing proxies cannot fill those fields.

For this workload the implementation substantially reduced mounted content, direct history JavaScript and median interaction intervals. The remaining delay before data appears deserves investigation. A useful next experiment would measure API serialization, transfer and parsing separately, then compare summary projections or server pagination with the current full snapshots. Such a change would alter the data contract or workload and should be evaluated independently of this comparison.
