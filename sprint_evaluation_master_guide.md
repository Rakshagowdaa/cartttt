# Master Sprint Evaluation Script & Deep Technical Guide
**Evaluator:** Kavade, Priyanka  
**Target Project:** Smart Cart E-Commerce Microservices Platform  

---

## Table of Contents
1. [Self-Introduction & Case Study Overview](#1-self-introduction--case-study-overview)
2. [Architecture Diagram & Services Walkthrough](#2-architecture-diagram--services-walkthrough)
3. [Live Notepad Coding: Fetch User by ID](#3-live-notepad-coding-fetch-user-by-id)
   - [Bean / Entity Layer & Annotations](#31-bean--entity-layer--annotations)
   - [Repository Layer](#32-repository-layer)
   - [Service Layer & Dependency Injection](#33-service-layer--dependency-injection)
   - [Controller Layer & REST Annotations](#34-controller-layer--rest-annotations)
4. [JUnit 5 Unit Testing & Mockito](#4-junit-5-unit-testing--mockito)
5. [Global Exception Handling](#5-global-exception-handling)
6. [Swagger, OpenAPI & Postman](#6-swagger-openapi--postman)
7. [Frontend Core: HTML, CSS & React](#7-frontend-core-html-css--react)
8. [Java 8: Method References & CompletableFuture](#8-java-8-method-references--completablefuture)
9. [Additional High-Yield Expected Questions](#9-additional-high-yield-expected-questions)

---

## 1. Self-Introduction & Case Study Overview

### Spoken Script (Self-Introduction)
> **"Hello Priyanka! I am a Full-Stack Java & Microservices Developer. My primary stack includes Java 17, Spring Boot 3, Spring Cloud, Spring Data JPA, Microservices Architecture, MySQL, JUnit 5/Mockito, and React for the frontend.**
> 
> **Today, I will present my Sprint Case Study: Smart Cart — a scalable, distributed E-Commerce platform built on a Microservices Architecture.**
> 
> **Smart Cart resolves the core challenges of monolithic e-commerce systems, such as single points of failure, tight coupling, and scaling bottlenecks, by decoupling domain capabilities into independent, event-driven, and fault-tolerant services."**

### Spoken Script (Case Study Details)
> **"The case study name is Smart Cart.**
> 
> **It consists of 7 core functional domain microservices along with 2 infrastructure components:**
> 1. **Auth Service (8081):** Handles user authentication, token generation (JWT), and authorization.
> 2. **User Service (8082):** Manages user profiles, credentials, address books, and roles.
> 3. **Product Service (8083):** Handles product cataloging, inventory counts, categories, and pricing.
> 4. **Cart Service (8084):** Manages real-time user shopping cart state.
> 5. **Order Service (8085):** Orchestrates order placement, workflow status, and item snapshots.
> 6. **Payment Service (8086):** Integrates third-party payment gateways (such as Razorpay) and transaction records.
> 7. **Notification Service (8087):** Sends order confirmations and status updates via email/SMS asynchronously.
> 8. **Discovery Server (Netflix Eureka - 8761):** Service registry for dynamic service discovery and client-side load balancing.
> 9. **API Gateway (Spring Cloud Gateway - 8080):** Centralized ingress router for rate limiting, JWT validation, and CORS management."**

---

## 2. Architecture Diagram & Services Walkthrough

### Spoken Script (Architecture Explanation)
> **"Let me share my screen to show the Architecture Diagram of Smart Cart.**
> 
> **Flow of a Request:**
> 1. **Ingress:** All incoming HTTP requests from the React Frontend or Postman land on the **API Gateway** on port `8080`.
> 2. **Service Discovery:** The API Gateway queries the **Eureka Discovery Server (Port 8761)** to resolve dynamic instance hostnames and IP addresses without hardcoding URLs.
> 3. **Database per Service:** Following microservices design patterns, each service is loosely coupled with its own isolated **MySQL Database** (e.g., `user_db`, `product_db`, `order_db`), ensuring database independence.
> 4. **Inter-Service RPC (OpenFeign):** When `Order Service` needs to process an order, it uses **Declarative Feign Clients** with **Resilience4j Circuit Breaker** to synchronously verify product stock with `Product Service` and fetch items from `Cart Service`."**

---

## 3. Live Notepad Coding: Fetch User by ID

### 3.1 Bean / Entity Layer & Annotations

#### Spoken Explanation to Evaluator:
> **"I will start by defining the Entity bean `User`. At the class level, I write `@Entity` to register it with JPA and `@Table(name = "users")` to map it to the database table.**
> 
> **Regarding `@GeneratedValue`: Is it mandatory?**
> **No, it is NOT mandatory.** If omitted, JPA assumes the application manually assigns primary key values before calling `repository.save()`. However, for auto-incrementing databases like MySQL, we specify `@GeneratedValue(strategy = GenerationType.IDENTITY)` so the underlying database auto-increments the surrogate key."**

#### Code to Write in Notepad:
```java
package com.smartcart.userservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "username", nullable = false, unique = true)
    private String username;

    @Column(name = "email", nullable = false, unique = true)
    private String email;

    @Column(name = "password", nullable = false)
    private String password;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    // Default No-Args Constructor (Mandatory for JPA entity instantiation)
    public User() {
    }

    // All-Args Constructor
    public User(Long id, String username, String email, String password, LocalDateTime createdAt) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = password;
        this.createdAt = createdAt;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
```

---

### 3.2 Repository Layer

#### Spoken Explanation to Evaluator:
> **"Next, I create the `UserRepository` interface extending `JpaRepository<User, Long>`. JPA automatically provides CRUD methods, including `findById(Long id)`, which returns an `Optional<User>`."**

#### Code to Write in Notepad:
```java
package com.smartcart.userservice.repository;

import com.smartcart.userservice.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    // Custom query method example if needed:
    // Optional<User> findByEmail(String email);
}
```

---

### 3.3 Service Layer & Dependency Injection

#### Spoken Explanation to Evaluator:
> **"Now, in the Service layer, I annotate the class with `@Service`.**
> 
> **Why am I not using `@Autowired` on the field level?**
> **Field injection (`@Autowired private UserRepository repo;`) is discouraged because:**
> 1. It creates hidden dependencies and prevents constructor-based immutability (`final`).
> 2. It makes unit testing harder without starting a Spring container or using reflection.
> **Instead, I use Constructor Injection.** In Spring 4.3+, if a class has a single constructor, Spring automatically injects dependencies without needing explicit `@Autowired`."**
> 
> **Why do we NOT use a `List` to find by ID?**
> **A Primary Key search (`findById`) returns at most one unique record. `JpaRepository.findById(id)` returns `Optional<T>`. Using `List<User>` would be incorrect because primary keys are unique and returning a collection implies multiple records, creating unnecessary heap overhead and missing `Optional` null-safety features like `.orElseThrow()`."**

#### Code to Write in Notepad:
```java
package com.smartcart.userservice.service;

import com.smartcart.userservice.entity.User;
import com.smartcart.userservice.exception.ResourceNotFoundException;
import com.smartcart.userservice.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;

    // Constructor Injection (Best Practice - @Autowired is implicit)
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }
}
```

---

### 3.4 Controller Layer & REST Annotations

#### Spoken Explanation to Evaluator:
> **"Finally, I implement the Controller layer using `@RestController` (which combines `@Controller` and `@ResponseBody`) and `@RequestMapping("/api/users")`. I use `@GetMapping("/{id}")` and map the URI variable using `@PathVariable Long id`."**

#### Code to Write in Notepad:
```java
package com.smartcart.userservice.controller;

import com.smartcart.userservice.entity.User;
import com.smartcart.userservice.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    // Constructor Injection
    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        User user = userService.getUserById(id);
        return ResponseEntity.ok(user);
    }
}
```

---

## 4. JUnit 5 Unit Testing & Mockito

### Spoken Explanation (JUnit 5 Annotations & Concepts):
> **Key JUnit 5 Annotations:**
> - `@Test`: Marks a method as a test method.
> - `@BeforeEach` / `@AfterEach`: Runs before/after each test method (replaces JUnit 4 `@Before` / `@After`).
> - `@BeforeAll` / `@AfterAll`: Runs once before/after all test methods in the class (must be static).
> - `@ExtendWith(MockitoExtension.class)`: Integrates Mockito with JUnit 5.
> - `@Mock` & `@InjectMocks`: Creates mock instances and injects them into the target class.
> 
> **Specific Evaluator Questions Answered:**
> 1. **Why do we use `@Timeout`?**
>    - `@Timeout(value = 2, unit = TimeUnit.SECONDS)` fails a test if its execution exceeds the specified duration.
>    - **Use cases:** Enforcing performance SLAs, preventing infinite loops, and detecting deadlocks or thread blocking in async calls.
> 2. **What is `@RepeatedTest` doing?**
>    - `@RepeatedTest(5)` executes the test repeatedly (e.g., 5 times).
>    - **Use cases:** Flaky test detection, concurrency testing, validating random/probabilistic algorithms, and verifying thread safety under repeated invocation.
> 3. **What is the role of `@DisplayName` in JUnit 5?**
>    - `@DisplayName("Should return user when valid ID is provided")` defines a readable name for the test method.
>    - **Role:** Replaces technical camelCase method names with readable descriptions in IDE runners, Gradle/Maven reports, and CI/CD pipelines."**

#### JUnit 5 Test Example Code:
```java
@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    @Test
    @DisplayName("Should return user details when existing user ID is passed")
    @Timeout(value = 1, unit = TimeUnit.SECONDS)
    void getUserById_Success() {
        User mockUser = new User(1L, "john_doe", "john@example.com", "pass123", LocalDateTime.now());
        Mockito.when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));

        User result = userService.getUserById(1L);

        Assertions.assertNotNull(result);
        Assertions.assertEquals("john_doe", result.getUsername());
        Mockito.verify(userRepository, Mockito.times(1)).findById(1L);
    }
}
```

---

## 5. Global Exception Handling

### Spoken Explanation:
> **1. Difference between `@ControllerAdvice` and `@RestControllerAdvice`:**
> - `@ControllerAdvice` returns view names (HTML templates).
> - `@RestControllerAdvice` combines `@ControllerAdvice` and `@ResponseBody`, returning structured JSON/XML response bodies.
> 
> **2. What happens if NO `@ExceptionHandler` is found?**
> - The exception bubbles up to Spring Boot's default fallback mechanism: `BasicErrorController`.
> - Spring generates a default payload (status 500 Internal Server Error, timestamp, path, error message) via `DefaultErrorAttributes`.
> 
> **3. Why shouldn't we catch generic `Exception` everywhere?**
> - **Swallowing Specific Domain Exceptions:** Hides actionable root causes (e.g., distinguishing `BadCredentialsException` vs `DatabaseConnectionException`).
> - **Breaks HTTP Status Code Standards:** Generic catches often default to HTTP 500, masking client errors (400, 404, 409).
> - **Violates Clean Architecture:** Forces duplicate try-catch boilerplate in business logic instead of delegating to a central `@RestControllerAdvice`."**

#### Global Exception Handler Code:
```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNotFound(ResourceNotFoundException ex) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", LocalDateTime.now());
        body.put("status", 404);
        body.put("error", "Not Found");
        body.put("message", ex.getMessage());
        return new ResponseEntity<>(body, HttpStatus.NOT_FOUND);
    }
}
```

---

## 6. Swagger, OpenAPI & Postman

### Spoken Explanation:
> **1. Difference between Swagger and Postman:**
> - **Swagger (OpenAPI):** A code-driven documentation framework. Automatically generates interactive UI (`/swagger-ui.html`) from annotation-decorated Spring Boot controllers.
> - **Postman:** An API client tool used for manually or automatically triggering HTTP requests, executing test suites, and running environment scripts.
> 
> **2. Difference between OpenAPI and Swagger:**
> - **OpenAPI:** The official, vendor-neutral specification standard (e.g., OpenAPI 3.0 specification).
> - **Swagger:** The commercial/open-source tooling ecosystem created by SmartBear (Swagger UI, Swagger Editor) that implements the OpenAPI specification.
> 
> **3. Exact Dependency Name for Spring Boot 3:**
> - Dependency: `springdoc-openapi-starter-webmvc-ui`
> - Artifact:
>   ```xml
>   <dependency>
>       <groupId>org.springdoc</groupId>
>       <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
>       <version>2.3.0</version>
>   </dependency>
>   ```"**

---

## 7. Frontend Core: HTML, CSS & React

### Spoken Explanation:
> **1. HTML: `id` vs `class`:**
> - `id`: Unique identifier intended for a **single** HTML element per page (`#elementId`).
> - `class`: Reusable identifier meant for grouping **multiple** elements for shared CSS styling (`.className`).
> 
> **2. What happens if multiple elements have the same `id`?**
> - The HTML document becomes syntactically invalid.
> - `document.getElementById('dupId')` will return **only the first element** in the DOM tree, ignoring the rest. Querying/manipulating DOM via JS produces bugs.
> 
> **3. HTML: `div` vs `span`:**
> - `div`: Block-level element; starts on a new line and takes up full container width.
> - `span`: Inline element; occupies only its content width and remains on the same line.
> 
> **4. React Reconciliation & Virtual DOM:**
> - **Reconciliation** is React's algorithm for comparing two Virtual DOM trees to determine minimal actual DOM updates.
> - Uses a heuristic $O(n)$ diffing algorithm based on element types and unique `key` props to update the real DOM efficiently.
> 
> **5. React `state` vs `props`:**
> - **State:** Internal, mutable state managed within the component (`useState`).
> - **Props:** External, immutable parameters passed down from a parent component."**

---

## 8. Java 8: Method References & CompletableFuture

### Spoken Explanation:
> **1. Method References (`::`):**
> Shorthand syntax for lambda expressions that call an existing method.
> Four types:
> 1. Static Method: `Math::max`
> 2. Instance Method of Particular Object: `System.out::println`
> 3. Instance Method of Arbitrary Object: `String::toUpperCase`
> 4. Constructor Reference: `User::new`
> 
> **2. CompletableFuture & Advantages over standard `Future`:**
> Standard `Future` in Java 5 was blocking (`future.get()`) and lacked chaining capability.
> `CompletableFuture` provides:
> - **Non-blocking asynchronous pipelines:** Chaining callbacks like `.thenApply()`, `.thenAccept()`, `.thenCombine()`.
> - **Manual Completion:** `.complete(value)` or `.completeExceptionally(ex)`.
> - **Exception Handling:** `.exceptionally()` or `.handle()`.
> - **Combine Multiple Async Operations:** `CompletableFuture.allOf()` and `anyOf()`."**

---

## 9. Additional High-Yield Expected Questions

| Question | Spoken Answer Script |
| :--- | :--- |
| **How do Microservices communicate?** | "Synchronously via **Spring Cloud OpenFeign** or **WebClient**, and asynchronously via message brokers like **Kafka / RabbitMQ**." |
| **What is Eureka Service Registry?** | "A lookup registry where microservices register their IP and port upon startup (`@EnableDiscoveryClient`), enabling dynamic load balancing via API Gateway." |
| **Explain Spring Security JWT Flow.** | "Client posts credentials to `/api/auth/login`. Auth service validates, signs a JWT token using a secret key, and returns it. Client sends token in header `Authorization: Bearer <token>` for downstream validation in API Gateway filter." |
| **How to solve JPA N+1 problem?** | "By default, `@OneToMany(fetch=FetchType.LAZY)` fires 1 initial query + N separate queries for child records. Solutions: Use `@EntityGraph(attributePaths = {"orders"})` or explicit JPQL `JOIN FETCH` queries." |
| **What is `@Transactional` isolation level?** | "Defines concurrency protection: `READ_UNCOMMITTED`, `READ_COMMITTED` (prevents dirty reads), `REPEATABLE_READ` (prevents non-repeatable reads), and `SERIALIZABLE`." |
