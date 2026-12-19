# Routing method

A vertex represents a gate or junction. Each edge is a straight segment of the synthetic network. Only those segments can be traversed. A field resolves to its access node, never to a centroid. The graph is rebuilt per calculation. GraphBuilder initializes every vertex, including isolated ones, then inserts a forward arc and a reverse arc only for bidirectional edges. Each arc retains the original edge.

For latitude φ and longitude λ in radians, with Δ denoting endpoint differences, Seed uses

    h = sin²(Δφ/2) + cos(φ1) cos(φ2) sin²(Δλ/2)
    meters = 2 × 6371000 × asin(√min(1,h))
    minutes = 0.06 × meters / speedKmh

Distances are stored without display rounding. Missing references, nonfinite weights and nonpositive distances or speeds are rejected when building the graph. The optimization criterion selects meters or minutes.

1. Insert the source with cost zero. Absent labels mean infinity.
2. Remove the minimum-cost visit. Skip outdated entries. Stop on the first current visit to the target.
3. For every outgoing arc, add its weight. A strict improvement replaces the best label and records both predecessor vertex and edge. Push a new visit.
4. Walk predecessors backwards and prepend nodes and edges. Sum both measures along the chosen edges. Emit [longitude, latitude] positions in traversal order.

With nonnegative weights, any cheaper alternative to a settled vertex would have required an earlier, smaller unsettled prefix. Minimum extraction excludes that possibility. Equal-cost alternatives retain the first improvement. There is no secondary tie objective. The lazy binary heap permits duplicate visits, giving O(V + E log(E+1)) time and O(V+E) space including graph construction, with E counting directed arcs.

No visit to the destination gives a domain error. A shared endpoint yields one node, zero edges, zero metrics and two coincident LineString positions. The isolated-node and one-way tests exercise different reasons for absence of a path.

## Reproducible example

On an unmodified seed, West interchange to Birch field takes nodes 1 → 6 → 11 → 16 by distance. The two dirt sections slow this corridor. The time objective uses 1 → 2 → 7 → 12 → 11 → 16. The measured API responses from the demonstration are about 4.448 km and 19.96 minutes versus 8.581 km and 8.83 minutes. These are computed model outputs only. Road speeds are assumptions. No traffic, turns, terrain or vehicle constraints enter the calculation.