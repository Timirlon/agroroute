package org.agro.entity;

import jakarta.persistence.*;
import org.agro.dto.Models.*;

@Entity
public class RoadEdge {

  @Id
  public Long id;

  public Long sourceId;
  public Long targetId;

  @Enumerated(EnumType.STRING)
  public Surface surface;

  public double meters;
  public double speed;
  public boolean bidirectional;
}
