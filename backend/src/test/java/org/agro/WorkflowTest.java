package org.agro;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.agro.dto.Models.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

@org.springframework.security.test.context.support.WithMockUser(roles="MANAGER")
@SpringBootTest
@AutoConfigureMockMvc
class WorkflowTest {

  @Autowired
  MockMvc mvc;

  @Autowired
  ObjectMapper mapper;

  @Test
  void workflow() throws Exception {
    var trip = new Trip(1L, null, 1L, Criterion.SHORTEST_DISTANCE);
    var body = mapper.writeValueAsString(trip);
    var response = mvc
      .perform(
        post("/api/routes/compare")
          .with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf())
          .contentType("application/json")
          .content(body)
      )
      .andExpect(status().isOk())
      .andReturn()
      .getResponse()
      .getContentAsString();
    var pair = mapper.readValue(response, Result[].class);
    assertTrue(pair[0].meters() < pair[1].meters());
    assertTrue(pair[0].minutes() > pair[1].minutes());
    assertEquals(4447.8, pair[0].meters(), 0.1);
    mvc
      .perform(
        post("/api/routes/optimize")
          .with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf())
          .contentType("application/json")
          .content(body)
      )
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.geometry.type").value("LineString"));
    mvc
      .perform(get("/api/dashboard/statistics"))
      .andExpect(jsonPath("$.routes").value(3));
    mvc
      .perform(get("/api/routes/history"))
      .andExpect(jsonPath("$.length()").value(3));
    mvc
      .perform(
        post("/api/routes/optimize")
          .with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf())
          .contentType("application/json")
          .content(
            mapper.writeValueAsString(
              new Trip(1L, null, 999L, trip.criterion())
            )
          )
      )
      .andExpect(status().isNotFound());
  }
}
