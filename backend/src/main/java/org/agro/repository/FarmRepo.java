package org.agro.repository;

import org.agro.entity.Farm;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FarmRepo extends JpaRepository<Farm, Long> {
  interface Match { Long getId(); }
  java.util.List<Match> findByNameContainingIgnoreCase(String name);
}
