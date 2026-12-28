package org.agro.controller;

import static org.springframework.http.HttpStatus.*;

import jakarta.validation.Valid;
import java.util.List;
import org.agro.dto.Models.*;
import org.agro.entity.*;
import org.agro.service.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public record Api(FieldService fields, Routing routing, org.agro.repository.FarmRepo farms) {
  @GetMapping("/fields/search")
  public List<Long> search(@RequestParam String q) {
    return farms.findByNameContainingIgnoreCase(q.trim()).stream().map(m -> m.getId()).toList();
  }

  @GetMapping("/fields")
  public List<Plot> list() {
    return fields.all();
  }

  @GetMapping("/fields/{id}")
  public Plot get(@PathVariable long id) {
    return fields.get(id);
  }

  @PostMapping("/fields")
  @ResponseStatus(CREATED)
  public Plot create(@RequestBody @Valid Plot p) {
    return fields.save(null, p);
  }

  @PutMapping("/fields/{id}")
  public Plot update(@PathVariable long id, @RequestBody @Valid Plot p) {
    return fields.save(id, p);
  }

  @DeleteMapping("/fields/{id}")
  @ResponseStatus(NO_CONTENT)
  public void delete(@PathVariable long id) {
    fields.delete(id);
  }

  @GetMapping("/roads/network")
  public Network network() {
    return routing.network();
  }

  @GetMapping("/roads/nodes")
  public List<RoadNode> nodes() {
    return network().nodes();
  }

  @GetMapping("/roads/edges")
  public List<RoadEdge> edges() {
    return network().edges();
  }

  @PostMapping("/routes/optimize")
  public Result optimize(@Valid @RequestBody Trip trip) {
    return routing.calculate(trip, trip.criterion());
  }

  @PostMapping("/routes/compare")
  public List<Result> compare(@Valid @RequestBody Trip trip) {
    return routing.compare(trip);
  }

  @GetMapping("/routes/history")
  public List<Entry> history() {
    return routing.entries();
  }

  @GetMapping("/routes/history/{id}")
  public Entry entry(@PathVariable long id) {
    return routing.entry(id);
  }

  @GetMapping("/dashboard/statistics")
  public Stats statistics() {
    return routing.stats();
  }
}
