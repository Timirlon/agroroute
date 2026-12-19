# HTTP API

Base URL `http://127.0.0.1:8080/api`. Vite proxies /api. Send JSON with Content-Type application/json. IDs are numbers. Success is 200 unless specified. No account or token is required.

| Method and path | Body | Response |
|---|---|---|
| GET /fields | — | Plot[] |
| GET /fields/{id} | — | Plot |
| POST /fields | Plot without id | 201 Plot |
| PUT /fields/{id} | Full replacement without id | Plot |
| DELETE /fields/{id} | — | 204 empty |
| GET /roads/nodes | — | RoadNode[] |
| GET /roads/edges | — | RoadEdge[] |
| GET /roads/network | — | Object with nodes and edges arrays |
| POST /routes/optimize | Trip with criterion | Result |
| POST /routes/compare | Trip, criterion optional and ignored | Result[] in distance then time order |
| GET /routes/history | — | Entry[] newest ID first |
| GET /routes/history/{id} | — | Entry |
| GET /dashboard/statistics | — | Stats |

## Plot example for POST or PUT

```json
{
  "name":"Trial block",
  "description":"Synthetic parcel",
  "hectares":15.3,
  "accessNodeId":16,
  "boundary":{"type":"Polygon","coordinates":[[
    [70.7,51.74],[70.704,51.74],[70.704,51.745],[70.7,51.745],[70.7,51.74]
  ]]}
}
```

The server adds id. Name is nonblank, up to 100 characters. Description is optional, up to 2000 characters. Area must be positive. Use an existing FIELD_ACCESS. One closed ring with 3–500 unique two-dimensional vertices is accepted. Longitude precedes latitude, in degrees within ±180 and ±90. Crossing segments and degenerate areas are rejected. Overlap with other plots and gate proximity are outside the validation model.

## Trip examples

Exactly one origin is allowed. Destination is always a field ID. Route costs are calculated on the server. Examples assume the pristine seed.

```bash
curl -X POST http://127.0.0.1:8080/api/routes/optimize -H 'Content-Type: application/json' -d '{"highwayId":1,"destinationFieldId":1,"criterion":"SHORTEST_DISTANCE"}'
curl -X POST http://127.0.0.1:8080/api/routes/optimize -H 'Content-Type: application/json' -d '{"originFieldId":1,"destinationFieldId":3,"criterion":"FASTEST_TIME"}'
curl -X POST http://127.0.0.1:8080/api/routes/compare -H 'Content-Type: application/json' -d '{"highwayId":1,"destinationFieldId":1}'
```

```powershell
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8080/api/routes/compare -ContentType application/json -Body '{"highwayId":1,"destinationFieldId":1}'
```

## Response shapes

- RoadNode has id, name, lat, lon and kind (HIGHWAY_ACCESS, INTERSECTION or FIELD_ACCESS).
- RoadEdge has id, sourceId, targetId, surface (HIGHWAY, PAVED_ROAD, GRAVEL_ROAD or DIRT_ROAD), meters, speed in km/h and bidirectional. Original orientation is retained even on reverse traversal.
- Result has origin and destination names, criterion, ordered nodes and edges, geometry (GeoJSON LineString), meters and minutes. The node sequence gives traversal orientation. For the first example, geometry is `{"type":"LineString","coordinates":[[70.7,51.7],[70.7,51.717],[70.7,51.734],[70.7,51.74]]}`.
- Entry has id, created (UTC ISO instant) and route (Result snapshot). Every success saves one entry per criterion, including repeat requests. Deleting a field preserves prior snapshots.
- Stats has fields, hectares, nodes, edges, meters (each network edge once), routes, averageMeters, averageMinutes and distribution (edge count by surface). Averages default to zero before any calculations.

Validation failures, nonexistent highway origins, invalid weights and unreachable trips return 400. Missing fields or history entries return 404. Domain errors include a message, for example `{"message":"Field not found"}`. Failed comparisons roll back both inserts.