package org.agro.service;

import java.awt.geom.Line2D;
import java.util.*;
import org.agro.dto.Models.*;
import org.agro.entity.Farm;
import org.agro.mapper.Json;
import org.agro.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class FieldService {

  private final FarmRepo farms;
  private final RoadNodeRepo nodes;
  private final Json json;

  public FieldService(FarmRepo farms, RoadNodeRepo nodes, Json json) {
    this.farms = farms;
    this.nodes = nodes;
    this.json = json;
  }

  private Farm require(long id) {
    return farms
      .findById(id)
      .orElseThrow(() -> new NoSuchElementException("Field not found"));
  }

  private Plot map(Farm f) {
    return new Plot(
      f.id,
      f.name,
      f.description,
      f.hectares,
      json.read(f.boundary, Polygon.class),
      f.accessNodeId
    );
  }

  public List<Plot> all() {
    return farms.findAll().stream().map(this::map).toList();
  }

  public Plot get(long id) {
    return map(require(id));
  }

  public void delete(long id) {
    farms.delete(require(id));
  }

  public Plot save(Long id, Plot p) {
    validate(p.boundary());
    if (
      !Double.isFinite(p.hectares()) || p.hectares() <= 0
    ) throw new IllegalArgumentException("Invalid area");
    if (
      nodes
        .findById(p.accessNodeId())
        .filter(n -> n.kind == Kind.FIELD_ACCESS)
        .isEmpty()
    ) throw new IllegalArgumentException("Select a valid field access node");
    var f = id == null ? new Farm() : require(id);
    f.name = p.name().trim();
    f.description = p.description();
    f.hectares = p.hectares();
    f.boundary = json.write(p.boundary());
    f.accessNodeId = p.accessNodeId();
    return map(farms.save(f));
  }

  static void validate(Polygon p) {
    var error = new IllegalArgumentException(
      "Draw one closed polygon with 3–500 distinct vertices and no crossings"
    );
    if (
      p == null ||
      !"Polygon".equals(p.type()) ||
      p.coordinates() == null ||
      p.coordinates().size() != 1
    ) throw error;
    var ring = p.coordinates().getFirst();
    if (
      ring == null ||
      ring.size() < 4 ||
      ring.size() > 501 ||
      !Objects.equals(ring.getFirst(), ring.getLast())
    ) throw error;
    for (var point : ring)
      if (
        point == null ||
        point.size() != 2 ||
        point.stream().anyMatch(v -> v == null || !Double.isFinite(v)) ||
        Math.abs(point.get(0)) > 180 ||
        Math.abs(point.get(1)) > 90
      ) throw error;
    int n = ring.size() - 1;
    if (new HashSet<>(ring).size() != n) throw error;
    var segments = new ArrayList<Line2D.Double>();
    double area = 0;
    for (int i = 0; i < n; i++) {
      var a = ring.get(i);
      var b = ring.get(i + 1);
      var line = new Line2D.Double(a.get(0), a.get(1), b.get(0), b.get(1));
      for (int j = 0; j < i - 1; j++) if (
        !(i == n - 1 && j == 0) && line.intersectsLine(segments.get(j))
      ) throw error;
      segments.add(line);
      area += line.x1 * line.y2 - line.x2 * line.y1;
    }
    if (Math.abs(area) < 1e-12) throw error;
  }
}
