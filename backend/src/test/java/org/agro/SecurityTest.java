package org.agro;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties="spring.datasource.url=jdbc:h2:mem:access")
@org.springframework.test.context.ActiveProfiles("demo")
@AutoConfigureMockMvc
class SecurityTest {
  @Autowired MockMvc mvc;

  @Test void anonymous() throws Exception {
    mvc.perform(get("/api/fields")).andExpect(status().isUnauthorized());
    mvc.perform(get("/api/auth/csrf")).andExpect(jsonPath("$.token").isNotEmpty());
    mvc.perform(post("/api/auth/login").param("username","admin")).andExpect(status().isForbidden());
    mvc.perform(post("/api/auth/login").with(csrf()).param("username","admin").param("password","wrong"))
      .andExpect(status().isUnauthorized());
  }

  @ParameterizedTest @ValueSource(strings={"admin","manager","user"})
  void access(String name) throws Exception {
    var session = (MockHttpSession) mvc.perform(post("/api/auth/login").with(csrf())
      .param("username",name).param("password",name+"-demo-3"))
      .andExpect(status().isNoContent()).andReturn().getRequest().getSession(false);
    mvc.perform(get("/api/auth/me").session(session)).andExpect(jsonPath("$.role").value(name.toUpperCase()));
    mvc.perform(get("/api/fields/search?q=").session(session)).andExpect(jsonPath("$[0]").isNumber());
    mvc.perform(get("/api/routes/history").session(session)).andExpect(status().isOk());
    for (String url : new String[]{"/api/routes/compare","/api/routes/optimize","/api/fields"})
      mvc.perform(post(url).session(session).with(csrf()).contentType("application/json").content("{}"))
        .andExpect(status().is(name.equals("user") ? 403 : 400));
    mvc.perform(put("/api/fields/1").session(session).with(csrf()).contentType("application/json").content("{}"))
      .andExpect(status().is(name.equals("user") ? 403 : 400));
    mvc.perform(delete("/api/fields/99999").session(session).with(csrf()))
      .andExpect(status().is(name.equals("admin") ? 404 : 403));
    mvc.perform(post("/api/admin/users").session(session).with(csrf()).contentType("application/json")
      .content("""
        {"username":"newuser","password":"test-password","role":"USER"}
        """)).andExpect(status().is(name.equals("admin") ? 201 : 403));
    mvc.perform(post("/api/auth/logout").session(session).with(csrf())).andExpect(status().isNoContent());
    org.junit.jupiter.api.Assertions.assertTrue(session.isInvalid());
  }
}
