package org.agro.entity;

import jakarta.persistence.*;

@Entity
public class Farm {

  @Id
  @GeneratedValue
  public Long id;

  public String name;

  @Column(length = 2000)
  public String description;

  public double hectares;

  @Lob
  public String boundary;

  public Long accessNodeId;
}
