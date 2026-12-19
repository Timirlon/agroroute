package org.agro.service;

import java.util.*;
import org.agro.algorithm.Dijkstra;
import org.agro.algorithm.Dijkstra.Arc;
import org.agro.dto.Models.Network;
import org.springframework.stereotype.Service;

@Service
public class GraphBuilder {

  public Map<Long, List<Arc>> build(Network network) {
    Map<Long, List<Arc>> graph = new HashMap<>();
    for (var n : network.nodes()) graph.put(n.id, new ArrayList<>());
    for (var e : network.edges()) {
      if (
        !graph.containsKey(e.sourceId) ||
        !graph.containsKey(e.targetId) ||
        !Double.isFinite(e.meters) ||
        e.meters <= 0
      ) throw new IllegalArgumentException("Invalid edge " + e.id);
      Dijkstra.minutes(e);
      graph.get(e.sourceId).add(new Arc(e.targetId, e));
      if (e.bidirectional) graph.get(e.targetId).add(new Arc(e.sourceId, e));
    }
    return graph;
  }
}
