package org.agro.config;

import static java.lang.Math.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.*;
import org.agro.dto.Models.*;
import org.agro.entity.*;
import org.agro.repository.*;
import org.agro.service.*;
import org.springframework.boot.*;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class Seed implements ApplicationRunner {

  private final RoadNodeRepo nodes;
  private final RoadEdgeRepo edges;
  private final FieldService fields;
  private final ObjectMapper mapper;

  public Seed(
    RoadNodeRepo nodes,
    RoadEdgeRepo edges,
    FieldService fields,
    ObjectMapper mapper
  ) {
    this.nodes = nodes;
    this.edges = edges;
    this.fields = fields;
    this.mapper = mapper;
  }

  record Data(List<RoadNode> nodes, List<RoadEdge> edges, List<Plot> fields) {}

  static double distance(RoadNode a, RoadNode b) {
    double h =
      pow(sin(toRadians(a.lat - b.lat) / 2), 2) +
      cos(toRadians(a.lat)) *
        cos(toRadians(b.lat)) *
        pow(sin(toRadians(a.lon - b.lon) / 2), 2);
    return 12742000 * asin(sqrt(min(1, h)));
  }

  @Transactional
  public void run(ApplicationArguments args) throws Exception {
    if (nodes.count() != 0) return;
    try (var input = getClass().getResourceAsStream("/demo.json")) {
      var data = mapper.readValue(input, Data.class);
      var index = new HashMap<Long, RoadNode>();
      data.nodes.forEach(n -> index.put(n.id, n));
      nodes.saveAll(data.nodes);
      for (var edge : data.edges)
        edge.meters = distance(
          index.get(edge.sourceId),
          index.get(edge.targetId)
        );
      edges.saveAll(data.edges);
      data.fields.forEach(f -> fields.save(null, f));
    }
  }
}
