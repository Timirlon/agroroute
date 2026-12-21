# Implementation decisions

| Area | Implementation and reason |
|---|---|
| Workload | BenchmarkSeeder runs transactionally under the benchmark profile. A nullable unique benchmarkSlot distinguishes generated snapshots without changing the graph. Missing indices are filled once. Entry exposes synthetic through both history reads. |
| Shared behavior | History.tsx owns search, source, criterion and ordering. HistoryRows.tsx filters into a new array before sorting and uses descending database ID to break ties. Means cover every match, including rows outside the viewport. |
| Control | Vite baseline aliases select pages.eager.ts and HistoryBaseline.tsx. Results derives data on every render, creates a fresh handler and maps all rows. No memo wrappers are used here. |
| Render cost | HistoryOptimized.tsx uses useMemo around the entire derivation. Scroll and expansion reuse the sorted array and means. Changing a query still requires a scan. React.memo skips retained rows when their entry, expansion flag, index and callbacks are unchanged. |
| Identity | useCallback keeps the toggle stable with a functional Set update. A second callback identifies virtual items by database ID until row order changes. Inline input handlers stay local because no memoized child consumes them. |
| Scrolling | TanStack Virtual estimates 52 px per row, observes real heights including expansion and overscans six rows per side. Spacer rows preserve scroll extent. Open IDs live above unmounted rows. The five-row dashboard preview stays simple. |
| Ownership | RTK Query owns server responses and existing mutation invalidation. Redux still holds shared map, selection and notification state. Neither derived arrays nor scroll state enter Redux. |
| Loading | pages.lazy.ts retains six dynamic imports. Suspense provides an accessible progress bar inside the shell. Leaflet CSS follows Fields and GIS. Explicit manual chunk membership keeps shared dependencies from being absorbed into feature chunks. Recharts is needed on Dashboard, not on direct history visits. |

A cache retains an extra array and the virtualizer maintains measurements. Offscreen content limits browser find, print and assistive navigation. Search uses the full response. Native table widths can shift with different visible labels. Check keyboard navigation and expanded rows before deploying to other browsers. For much larger datasets, evaluate server pagination and aggregates separately.
