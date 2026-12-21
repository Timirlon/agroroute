package org.agro.service;

import java.time.Instant;
import java.util.List;
import org.agro.dto.Models.*;
import org.agro.entity.*;
import org.agro.mapper.Json;
import org.agro.repository.HistoryRepo;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("benchmark")
public class BenchmarkSeeder implements CommandLineRunner {
  private final HistoryRepo history;
  private final Json json;

  public BenchmarkSeeder(HistoryRepo history, Json json) {
    this.history = history;
    this.json = json;
  }

  @Override
  @Transactional
  public void run(String... args) {
    var existing = history.occupiedSlots();
    var start = Instant.parse("2024-01-01T00:00:00Z");
    for (int i = 0; i < 5000; i++) {
      if (existing.contains(i)) continue;
      var a = node(2L*i + 1, "Depot " + i % 50, Kind.HIGHWAY_ACCESS, 70 + i % 50 * .01);
      var b = node(2L*i + 2, "Field " + i / 50, Kind.FIELD_ACCESS, a.lon + .01 + i * 37 % 300 * .001);
      var edge = new RoadEdge();
      edge.id = i + 1L;
      edge.sourceId = a.id;
      edge.targetId = b.id;
      edge.surface = Surface.GRAVEL_ROAD;
      edge.speed = 30 + i % 31;
      edge.meters = Math.round((b.lon - a.lon) * 75000);
      var h = new History();
      h.benchmarkSlot = i;
      h.created = start.plusSeconds(i * 3600L).toString();
      h.meters = edge.meters;
      h.minutes = h.meters * .06 / edge.speed;
      var criterion = i % 2 == 0 ? Criterion.SHORTEST_DISTANCE : Criterion.FASTEST_TIME;
      var line = new Line("LineString", List.of(List.of(a.lon, a.lat), List.of(b.lon, b.lat)));
      h.payload = json.write(new Result(a.name, b.name, criterion, List.of(a,b),
        List.of(edge), line, h.meters, h.minutes));
      history.save(h);
    }
  }

  private RoadNode node(long id, String name, Kind kind, double lon) {
    var n = new RoadNode();
    n.id = id;
    n.name = name;
    n.kind = kind;
    n.lat = 51;
    n.lon = lon;
    return n;
  }
}
