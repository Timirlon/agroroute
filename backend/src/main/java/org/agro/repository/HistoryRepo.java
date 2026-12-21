package org.agro.repository;

import org.agro.entity.History;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HistoryRepo extends JpaRepository<History, Long> {
  @org.springframework.data.jpa.repository.Query("select h.benchmarkSlot from History h where h.benchmarkSlot is not null")
  java.util.Set<Integer> occupiedSlots();
}
