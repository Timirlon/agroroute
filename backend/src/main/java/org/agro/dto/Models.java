package org.agro.dto;

import jakarta.validation.constraints.*;
import java.util.List;
import org.agro.entity.*;

public class Models {

  public enum Criterion {
    SHORTEST_DISTANCE,
    FASTEST_TIME,
  }

  public enum Kind {
    HIGHWAY_ACCESS,
    INTERSECTION,
    FIELD_ACCESS,
  }

  public enum Surface {
    HIGHWAY,
    PAVED_ROAD,
    GRAVEL_ROAD,
    DIRT_ROAD,
  }

  public record Polygon(String type, List<List<List<Double>>> coordinates) {}

  public record Plot(
    Long id,
    @NotBlank @Size(max = 100) String name,
    @Size(max = 2000) String description,
    @NotNull @Positive Double hectares,
    @NotNull Polygon boundary,
    @NotNull Long accessNodeId
  ) {}

  public record Network(List<RoadNode> nodes, List<RoadEdge> edges) {}

  public record Trip(
    Long highwayId,
    Long originFieldId,
    @NotNull Long destinationFieldId,
    Criterion criterion
  ) {}

  public record Line(String type, List<List<Double>> coordinates) {}

  public record Result(
    String origin,
    String destination,
    Criterion criterion,
    List<RoadNode> nodes,
    List<RoadEdge> edges,
    Line geometry,
    double meters,
    double minutes
  ) {}

  public record Entry(Long id, String created, Result route, boolean synthetic) {}

  public record Stats(
    long fields,
    double hectares,
    long nodes,
    long edges,
    double meters,
    long routes,
    double averageMeters,
    double averageMinutes,
    java.util.Map<Surface, Long> distribution
  ) {}
}
