# Route History results

Windows, Node 24.19.0, JDK 21.0.11, Vite 6.4.6, headless Chrome 159.0.8154.110. Local preview and Spring Boot, 1440 × 900, en-GB, UTC, default CPU and network. Both versions received identical UTF-8 response text with SHA-256 digest 7568a71339ec0075ac7251044ba22965d9a0796bc418187bdc0c8d18dffb8ebc.

Browser values are medians of three observations per build after verification workloads finished. Earlier harness development runs overlapped other commands and are excluded. Sizes come from one paired production build. Reduction = (baseline − optimized) / baseline × 100.

| Metric | Baseline | Optimized | Improvement | Explanation |
|---|---:|---:|---:|---|
| Shell JS, bytes | 1104425 | 506932 | 54.10% | Eager page imports removed |
| Shell JS, gzip bytes | 329002 | 163901 | 50.18% | Per-file compression |
| Direct history JS, bytes | 1104425 | 526063 | 52.37% | Includes lazy history dependencies |
| Direct history JS, gzip bytes | 329002 | 170891 | 48.06% | No map or chart chunk |
| FCP, ms | 508 | 436 | 14.17% | Less startup code, sensitive to scheduling |
| Ready, ms | 2914.4 | 1428.2 | 51.00% | Smaller module graph and fewer mounted rows |
| Search, ms | 166 | 31.8 | 80.84% | Fewer removals and updates |
| Distance sort, ms | 1237.5 | 33 | 97.33% | Less DOM reordering |
| Mounted routes | 5000 | 16 | 99.68% | Window and overscan |
| DOM elements | 45108 | 254 | 99.44% | Fewer cells and buttons |
| DOM nodes | 100157 | 475 | 99.53% | Includes text nodes |
| React Results render, ms | Pending | Pending | — | React DevTools |
| React commit, ms | Pending | Pending | — | Capture separately by action |
| Performance panel event to paint, ms | Pending | Pending | — | Inspect trace frames |
| Lighthouse Performance | Pending | Pending | — | Higher is better |

## Individual runs in execution order

| Build | FCP ms | Ready ms | Search ms | Sort ms |
|---|---:|---:|---:|---:|
| Baseline |708|3272.2|167.9|1234.3|
| Optimized |428|1428.2|32.4|33|
| Optimized |436|1352|31.8|33.1|
| Baseline |484|2914.4|166|1237.5|
| Baseline |508|2794.8|161|1407.8|
| Optimized |436|1668.8|31.3|33|

Counts were constant within each variant. Search and sort measure dispatch through a second animation frame, including frame waiting. Ready includes API and rendering. Results describe this machine and workload. The combined experiment cannot attribute individual milliseconds to memoization. See the [protocol](performance-analysis.md) for reproduction and missing captures.
