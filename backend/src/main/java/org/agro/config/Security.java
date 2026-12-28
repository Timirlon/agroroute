package org.agro.config;

import static org.springframework.http.HttpMethod.*;
import org.springframework.context.annotation.*;
import org.springframework.core.env.Environment;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class Security {
  @Bean
  BCryptPasswordEncoder encoder() { return new BCryptPasswordEncoder(); }

  @Bean
  InMemoryUserDetailsManager accountStore(Environment env, BCryptPasswordEncoder encoder) {
    var users = new InMemoryUserDetailsManager();
    if (env.matchesProfiles("demo")) {
      for (String role : new String[]{"ADMIN", "MANAGER", "USER"}) {
        String name = role.toLowerCase(java.util.Locale.ROOT);
        users.createUser(User.withUsername(name).password(encoder.encode(name + "-demo-3")).roles(role).build());
      }
    }
    if (env.matchesProfiles("benchmark")) {
      users.createUser(User.withUsername("benchmark").password(encoder.encode("benchmark-demo-3")).roles("USER").build());
    }
    return users;
  }

  @Bean
  SecurityFilterChain chain(HttpSecurity http) throws Exception {
    return http
      .requestCache(c -> c.disable())
      .exceptionHandling(e -> e.authenticationEntryPoint((req,res,ex) -> res.setStatus(401)))
      .authorizeHttpRequests(auth -> auth
        .dispatcherTypeMatchers(jakarta.servlet.DispatcherType.ERROR).permitAll()
        .requestMatchers(GET, "/api/auth/csrf").permitAll()
        .requestMatchers("/api/admin/**").hasRole("ADMIN")
        .requestMatchers(GET, "/api/**").authenticated()
        .requestMatchers(DELETE, "/api/fields/*").hasRole("ADMIN")
        .requestMatchers(POST, "/api/fields", "/api/routes/compare", "/api/routes/optimize").hasAnyRole("ADMIN","MANAGER")
        .requestMatchers(PUT, "/api/fields/*").hasAnyRole("ADMIN","MANAGER")
        .anyRequest().denyAll())
      .formLogin(l -> l.loginProcessingUrl("/api/auth/login")
        .successHandler((req,res,user) -> res.setStatus(204))
        .failureHandler((req,res,ex) -> res.setStatus(401)))
      .logout(l -> l.logoutUrl("/api/auth/logout")
        .logoutSuccessHandler((req,res,user) -> res.setStatus(204)))
      .build();
  }
}
