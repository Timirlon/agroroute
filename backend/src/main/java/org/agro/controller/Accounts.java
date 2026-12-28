package org.agro.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public record Accounts(InMemoryUserDetailsManager users, BCryptPasswordEncoder encoder) {
  public record Identity(String username, String role) {}
  public enum Role { ADMIN, MANAGER, USER }
  public record Registration(
    @NotNull @Pattern(regexp="[a-z0-9_-]{3,32}") String username,
    @NotBlank @Size(min=12,max=72) String password,
    @NotNull Role role) {}

  @GetMapping("/api/auth/csrf")
  public CsrfToken token(CsrfToken token) { return token; }

  @GetMapping("/api/auth/me")
  public Identity me(Authentication auth) {
    return new Identity(auth.getName(), auth.getAuthorities().iterator().next().getAuthority().substring(5));
  }

  @PostMapping("/api/admin/users")
  @ResponseStatus(HttpStatus.CREATED)
  public synchronized Identity create(@Valid @RequestBody Registration input) {
    if (users.userExists(input.username())) throw new ResponseStatusException(HttpStatus.CONFLICT);
    if (input.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
      throw new IllegalArgumentException("Password exceeds 72 bytes");
    users.createUser(User.withUsername(input.username()).password(encoder.encode(input.password()))
      .roles(input.role().name()).build());
    return new Identity(input.username(), input.role().name());
  }
}
