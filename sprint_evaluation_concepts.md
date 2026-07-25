# Microservices & Java Concepts Q&A Master Sheet

This cheat sheet provides complete, direct, and technically precise answers to all key core Java, Spring Boot, microservices, and system design questions.

---

## 1. Core Java & Programming Concepts

### Synchronous vs. Asynchronous Communication
* **Synchronous:** A blocking execution pattern. The caller sends a request and must wait for the response before proceeding (e.g., Spring OpenFeign client calls).
* **Asynchronous:** A non-blocking execution pattern. The caller sends a request/event and immediately proceeds with other tasks without waiting for a response (e.g., publishing a payment success message to Apache Kafka).

### Deadlock
* **Definition:** A situation where two or more threads are blocked forever, each waiting for a resource that is held by another thread in the group.
* **Coffman Conditions for Deadlock:**
  1. **Mutual Exclusion:** Resources cannot be shared.
  2. **Hold and Wait:** A thread holding a resource can request new ones.
  3. **No Preemption:** Resources cannot be forcibly taken from a thread.
  4. **Circular Wait:** Thread A waits for Thread B, which waits for Thread A.

### Deadlock Solutions
* **Lock Ordering:** Force all threads to acquire locks in the exact same predefined sequence.
* **Lock Timeout (`tryLock`):** Avoid infinite blocking by using `ReentrantLock.tryLock(timeout, timeUnit)`. If the lock is not acquired within the limit, the thread releases its held locks and backs off.
* **Avoid Nested Locks:** Limit the scope of synchronized blocks.

### HashMap Internal Working
* **Data Structure:** Based on a hash table (an array of buckets containing linked lists, which convert to Red-Black Trees if a bucket has $\ge 8$ nodes to maintain $O(\log N)$ search time, known as Treeification).
* **`put(K, V)`:**
  1. Computes the key's hash code and maps it to a bucket index using `(n - 1) & hash`.
  2. If the bucket is empty, it creates a new `Node`.
  3. If a collision occurs (same index), it traverses the chain. If a matching key is found (via `.equals()`), the value is updated. Otherwise, it appends a new node to the list/tree.
* **`get(K)`:** Computes the hash, locates the bucket index, and traverses the nodes comparing keys using `equals()` to return the matching value.

---

## 2. Spring Framework & Security

### What is Spring MVC?
* **Definition:** A model-view-controller web framework built around the **Front Controller pattern** using Spring's `DispatcherServlet`.
* **Flow:**
  1. HTTP request hits `DispatcherServlet`.
  2. `DispatcherServlet` queries `HandlerMapping` to locate the appropriate Controller.
  3. The Controller executes business service logic and returns a Model and View name (or serialized data via `@ResponseBody` / REST controller).
  4. The View Resolver renders the view, or HTTP responses are sent directly as JSON.

### Spring Security
* **Definition:** A highly customizable authentication and authorization framework.
* **Mechanism:** It intercepts incoming requests using a chain of servlet filters called the **`SecurityFilterChain`**. These filters handle CORS policies, CSRF tokens, session validations, username/password authentications, and role-based access control.

### JWT (JSON Web Token) Components
A JWT is a compact string separated by dots (`.`) containing three parts:
1. **Header:** Contains the metadata (e.g., `{"alg": "HS256", "typ": "JWT"}`).
2. **Payload:** Contains the claims, which are statements about the user (e.g., user ID, roles, token expiration time).
3. **Signature:** Created by hashing the encoded Header + encoded Payload using a secret key. This guarantees the token has not been tampered with.

### JWT Working Flow
1. **Authentication:** The client sends credentials (username/password) to the Auth controller.
2. **Generation:** Upon validation, the server generates a JWT signed with a secret key and returns it.
3. **Storage:** The client stores the JWT in local storage or cookies.
4. **Access:** For subsequent requests, the client attaches the token in the `Authorization: Bearer <Token>` header.
5. **Verification:** The API Gateway extracts the token, verifies the signature using the shared secret key, parses user roles, and routes the validated request.

---

## 3. Advanced Java & Spring Features

### Multithreading
* **Definition:** The concurrent execution of two or more threads to maximize CPU utilization. In Java, this is achieved by extending the `Thread` class, implementing the `Runnable` or `Callable` interfaces, and utilizing thread pools managed by `ExecutorService`.

### `@Transactional`
* **Definition:** A Spring annotation that automates transaction management.
* **Mechanism:** Spring wraps the target class/method in an AOP proxy. When the method is invoked, the proxy starts a database transaction. If the method executes successfully, changes are committed. If any `RuntimeException` is thrown, the transaction is automatically rolled back, protecting the database from inconsistent states.

### Circuit Breaker (Resilience4j)
* **Definition:** A pattern that prevents cascading service failures in microservices.
* **States:**
  * **CLOSED:** Requests pass through normally. If failure rate exceeds a threshold, it transitions to OPEN.
  * **OPEN:** Intercepts requests immediately without executing the remote call, executing a local fallback method instead.
  * **HALF-OPEN:** Allows a limited number of test requests to check if the downstream service has recovered. If successful, it reverts to CLOSED; otherwise, it returns to OPEN.

### Singleton Design Pattern
* **Definition:** A pattern ensuring a class has only one instance and provides a global access point to it.
* **In Spring:** By default, all Spring Beans are singletons. The ApplicationContext instantiates the bean once and shares it across all injection points.

### Inversion of Control (IoC)
* **Definition:** A design principle where the control of object creation, configuration, and dependency resolution is transferred from the developer's code to the framework container (Spring IoC Container).

### Dependency Injection (DI) & Bean Management
* **Spring Beans:** Objects managed by the Spring IoC Container.
* **Management:** We define beans using stereotype annotations (e.g., `@Component`, `@Service`, `@Repository`) or configuration classes (`@Bean`). The container instantiates them, injects their dependencies using constructor or setter injection (Autowired), and manages their lifecycles.

### Java Persistence API (JPA)
* **Definition:** A specification for Object-Relational Mapping (ORM) in Java. It allows developers to map database tables directly to Java classes (Entities) and write database queries using object-oriented queries (JPQL). **Hibernate** is the default JPA implementation used in Spring Boot.

---

## 4. Coding & Project Functionality

### Java 8 Stream: Find 4th Distinct Element from a String
Here is the stream expression to skip the first 3 unique characters and find the 4th distinct character in a string:

```java
public class StreamExercise {
    public static void main(String[] args) {
        String input = "abacdbefg"; // Distinct elements: a, b, c, d, b(duplicate), e, f, g...
        
        Character fourthDistinct = input.chars()                  // Convert to IntStream of char codes
                .mapToObj(c -> (char) c)                         // Convert to Stream<Character>
                .distinct()                                      // Keep only distinct elements
                .skip(3)                                         // Skip the first 3 (1st, 2nd, 3rd)
                .findFirst()                                     // Retrieve the 4th
                .orElse(null);                                   // Return null if fewer than 4 distinct chars
        
        System.out.println("4th distinct element: " + fourthDistinct); // Output: d
    }
}
```

### Project Functionality
> "Smart Cart is a multi-vendor e-commerce platform. Customers register and authenticate through JWT, search and browse inventory catalogs managed by vendors, add items to their carts, apply coupons, and checkout securely using Razorpay integration. 
> 
> The system tracks orders, logs payouts due to each merchant, and asynchronously sends confirmation receipts via email through Kafka messaging queues."
