package org.agro;

import static org.agro.dto.Models.Criterion.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.*;
import org.agro.algorithm.Dijkstra;
import org.agro.dto.Models.*;
import org.agro.entity.*;
import org.agro.repository.*;
import org.agro.service.*;
import org.junit.jupiter.api.*;

class RoutesTest {

  RoadNode node(long id) {
    var n = new RoadNode();
    n.id = id;
    return n;
  }

  RoadEdge edge(long a, long b, double meters, double speed) {
    var e = new RoadEdge();
    e.sourceId = a;
    e.targetId = b;
    e.meters = meters;
    e.speed = speed;
    return e;
  }

  Network net = new Network(
    List.of(node(1), node(2), node(3), node(4)),
    List.of(edge(1, 2, 1000, 10), edge(1, 3, 750, 60), edge(3, 2, 750, 60))
  );
  Map<Long, List<Dijkstra.Arc>> graph = new GraphBuilder().build(net);

  @Test
  void distance() {
    assertEquals(
      List.of(1L, 2L),
      Dijkstra.solve(graph, 1, 2, SHORTEST_DISTANCE).ids()
    );
  }

  @Test
  void time() {
    var p = Dijkstra.solve(graph, 1, 2, FASTEST_TIME);
    assertEquals(List.of(1L, 3L, 2L), p.ids());
    assertEquals(1.5, p.edges().stream().mapToDouble(Dijkstra::minutes).sum());
  }

  @Test
  void disconnected() {
    assertThrows(IllegalArgumentException.class, () ->
      Dijkstra.solve(graph, 1, 4, FASTEST_TIME)
    );
  }

  @Test
  void oneWay() {
    assertThrows(IllegalArgumentException.class, () ->
      Dijkstra.solve(graph, 2, 1, FASTEST_TIME)
    );
  }

  @Test
  void same() {
    assertTrue(Dijkstra.solve(graph, 1, 1, FASTEST_TIME).edges().isEmpty());
  }

  @Test
  void invalid() {
    assertThrows(IllegalArgumentException.class, () ->
      Dijkstra.solve(graph, 1, 7, FASTEST_TIME)
    );
    for (double s : new double[] { 0, -1, Double.NaN }) {
      net.edges().getFirst().speed = s;
      assertThrows(IllegalArgumentException.class, () ->
        new GraphBuilder().build(net)
      );
    }
  }

  @Test
  void wrongGate() {
    var nodes = mock(RoadNodeRepo.class);
    when(nodes.findById(1L)).thenReturn(Optional.of(node(1)));
    var service = new FieldService(mock(FarmRepo.class), nodes, null);
    var a = List.of(0d, 0d);
    var polygon = new Polygon(
      "Polygon",
      List.of(List.of(a, List.of(1d, 0d), List.of(0d, 1d), a))
    );
    assertThrows(IllegalArgumentException.class, () ->
      service.save(null, new Plot(null, "A", "", 1d, polygon, 1L))
    );
    verify(nodes).findById(1L);
  }
}
