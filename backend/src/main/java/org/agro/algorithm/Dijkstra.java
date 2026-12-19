package org.agro.algorithm;

import java.util.*;
import org.agro.dto.Models.Criterion;
import org.agro.entity.RoadEdge;

public final class Dijkstra {

  public record Arc(long to, RoadEdge edge) {}

  private record Visit(long node, double cost) {}

  private record Step(long from, RoadEdge edge) {}

  public record Path(List<Long> ids, List<RoadEdge> edges) {}

  public static double minutes(RoadEdge e) {
    if (
      !Double.isFinite(e.speed) || e.speed <= 0
    ) throw new IllegalArgumentException("Invalid road speed");
    return (e.meters * .06) / e.speed;
  }

  public static Path solve(
    Map<Long, List<Arc>> graph,
    long start,
    long end,
    Criterion criterion
  ) {
    if (
      !graph.containsKey(start) || !graph.containsKey(end) || criterion == null
    ) throw new IllegalArgumentException("Unknown endpoint or criterion");
    var queue = new PriorityQueue<>(Comparator.comparingDouble(Visit::cost));
    var best = new HashMap<Long, Double>();
    var previous = new HashMap<Long, Step>();
    best.put(start, 0d);
    queue.add(new Visit(start, 0));
    while (!queue.isEmpty()) {
      var current = queue.remove();
      if (current.cost > best.get(current.node)) continue;
      if (current.node == end) {
        var ids = new LinkedList<Long>();
        var edges = new LinkedList<RoadEdge>();
        ids.add(end);
        while (ids.getFirst() != start) {
          var step = previous.get(ids.getFirst());
          edges.addFirst(step.edge);
          ids.addFirst(step.from);
        }
        return new Path(ids, edges);
      }
      for (var arc : graph.get(current.node)) {
        double weight =
          criterion == Criterion.FASTEST_TIME
            ? minutes(arc.edge)
            : arc.edge.meters;
        double cost = current.cost + weight;
        if (cost < best.getOrDefault(arc.to, Double.POSITIVE_INFINITY)) {
          best.put(arc.to, cost);
          previous.put(arc.to, new Step(current.node, arc.edge));
          queue.add(new Visit(arc.to, cost));
        }
      }
    }
    throw new IllegalArgumentException("Destination is unreachable");
  }
}
