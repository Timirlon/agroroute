package org.agro.entity;

import jakarta.persistence.*;
import org.agro.dto.Models.*;

@Entity
public class RoadNode {

  @Id
  public Long id;

  public String name;
  public double lat;
  public double lon;

  @Enumerated(EnumType.STRING)
  public Kind kind;
}
