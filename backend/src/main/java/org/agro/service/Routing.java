package org.agro.service;

import java.util.*;
import java.util.stream.Collectors;
import org.agro.algorithm.Dijkstra;
import org.agro.dto.Models.*;
import org.agro.entity.*;
import org.agro.mapper.Json;
import org.agro.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class Routing {

  private final RoadNodeRepo nodes;
  private final RoadEdgeRepo edges;
  private final FieldService fields;
  private final HistoryRepo history;
  private final GraphBuilder builder;
  private final Json json;

  public Routing(
    RoadNodeRepo nodes,
    RoadEdgeRepo edges,
    FieldService fields,
    HistoryRepo history,
    GraphBuilder builder,
    Json json
  ) {
    this.nodes = nodes;
    this.edges = edges;
    this.fields = fields;
    this.history = history;
    this.builder = builder;
    this.json = json;
  }

  public Network network() {
    return new Network(nodes.findAll(), edges.findAll());
  }

  public List<Result> compare(Trip trip) {
    return List.of(
      calculate(trip, Criterion.SHORTEST_DISTANCE),
      calculate(trip, Criterion.FASTEST_TIME)
    );
  }

  public Result calculate(Trip trip, Criterion criterion) {
    if (
      (trip.highwayId() == null) == (trip.originFieldId() == null)
    ) throw new IllegalArgumentException("Choose exactly one origin");
    var network = network();
    var index = new HashMap<Long, RoadNode>();
    network.nodes().forEach(n -> index.put(n.id, n));
    var destination = fields.get(trip.destinationFieldId());
    long start;
    String origin;
    if (trip.highwayId() != null) {
      var node = index.get(trip.highwayId());
      if (
        node == null || node.kind != Kind.HIGHWAY_ACCESS
      ) throw new IllegalArgumentException("Invalid highway access");
      start = node.id;
      origin = node.name;
    } else {
      var plot = fields.get(trip.originFieldId());
      start = plot.accessNodeId();
      origin = plot.name();
    }
    var path = Dijkstra.solve(
      builder.build(network),
      start,
      destination.accessNodeId(),
      criterion
    );
    var ordered = path.ids().stream().map(index::get).toList();
    var points = new ArrayList<>(
      ordered
        .stream()
        .map(n -> List.of(n.lon, n.lat))
        .toList()
    );
    if (points.size() == 1) points.add(points.getFirst());
    var result = new Result(
      origin,
      destination.name(),
      criterion,
      ordered,
      path.edges(),
      new Line("LineString", points),
      path
        .edges()
        .stream()
        .mapToDouble(e -> e.meters)
        .sum(),
      path.edges().stream().mapToDouble(Dijkstra::minutes).sum()
    );
    var h = new History();
    h.created = java.time.Instant.now().toString();
    h.meters = result.meters();
    h.minutes = result.minutes();
    h.payload = json.write(result);
    history.save(h);
    return result;
  }

  private Entry entry(History h) {
    return new Entry(h.id, h.created, json.read(h.payload, Result.class), h.benchmarkSlot != null);
  }

  public List<Entry> entries() {
    return history
      .findAll(org.springframework.data.domain.Sort.by("id").descending())
      .stream()
      .map(this::entry)
      .toList();
  }

  public Entry entry(long id) {
    return entry(
      history
        .findById(id)
        .orElseThrow(() -> new NoSuchElementException("Route not found"))
    );
  }

  public Stats stats() {
    var plots = fields.all();
    var roads = edges.findAll();
    var trips = history.findAll();
    return new Stats(
      plots.size(),
      plots.stream().mapToDouble(Plot::hectares).sum(),
      nodes.count(),
      roads.size(),
      roads
        .stream()
        .mapToDouble(e -> e.meters)
        .sum(),
      trips.size(),
      trips
        .stream()
        .mapToDouble(h -> h.meters)
        .average()
        .orElse(0),
      trips
        .stream()
        .mapToDouble(h -> h.minutes)
        .average()
        .orElse(0),
      roads
        .stream()
        .collect(Collectors.groupingBy(e -> e.surface, Collectors.counting()))
    );
  }
}
