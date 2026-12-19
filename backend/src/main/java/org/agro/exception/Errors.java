package org.agro.exception;

import static org.springframework.http.HttpStatus.*;

import java.util.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class Errors {

  @ResponseStatus(NOT_FOUND)
  @ExceptionHandler(NoSuchElementException.class)
  public Map<String, String> missing(NoSuchElementException e) {
    return Map.of("message", e.getMessage());
  }

  @ResponseStatus(BAD_REQUEST)
  @ExceptionHandler(IllegalArgumentException.class)
  public Map<String, String> invalid(IllegalArgumentException e) {
    return Map.of("message", e.getMessage());
  }

  @ResponseStatus(BAD_REQUEST)
  @ExceptionHandler({
    MethodArgumentNotValidException.class,
    HttpMessageNotReadableException.class,
  })
  public Map<String, String> invalidBody() {
    return Map.of(
      "message",
      "Check the required values, geometry and number formats."
    );
  }
}
