package org.agro.entity;

import jakarta.persistence.*;

@Entity
public class History {

  @Id
  @GeneratedValue
  public Long id;

  public String created;
  public double meters;
  public double minutes;

  @Lob
  public String payload;
}
