package org.agro;

import static org.junit.jupiter.api.Assertions.*;
import org.agro.entity.History;
import org.agro.repository.HistoryRepo;
import org.agro.service.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:benchmark")
@Transactional
class BenchmarkTest {
  @Test
  void preservesExistingAndRepeats(@Autowired HistoryRepo repo, @Autowired Routing routing,
      @Autowired org.agro.mapper.Json json) {
    assertEquals(0, repo.occupiedSlots().size());
    var seed = new BenchmarkSeeder(repo, json);
    var saved = new History();
    saved.payload = "null";
    repo.save(saved);
    long count = repo.count();
    seed.run();
    seed.run();
    assertEquals(count + 5000, repo.count());
    assertTrue(repo.existsById(saved.id));
    var rows = routing.entries().stream().filter(e -> e.synthetic()).toList();
    assertEquals(5000, rows.size());
    assertEquals("Depot 49", rows.getFirst().route().origin());
    assertEquals("2024-01-01T00:00:00Z", rows.getLast().created());
  }
}
