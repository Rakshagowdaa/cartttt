# Sprint Evaluation Master Q&A Script

This document contains **complete, fully-written answers** to every core question you might be asked during your sprint evaluation. You can read these answers directly or use them to study for the presentation.

---

## Part 1: Project Overview & Bounded Contexts

### Question: "Can you explain your case study / project?"
**Answer:**
> "Smart Cart is a distributed e-commerce platform built using a microservices architecture. Instead of a single monolithic application, the platform is decomposed into 10 decoupled microservices:
> * **api-gateway:** Routes client traffic and manages global security.
> * **discovery-server:** Uses Netflix Eureka to connect services dynamically.
> * **auth-service:** Manages user sessions, registration, and tokens.
> * **user-service:** Stores user profiles and manages block/unblock flags.
> * **product-service:** Contains inventory, catalogs, and product reviews.
> * **cart-service:** Manages temporary user shopping carts.
> * **order-service:** Executes order placement, tracking, and vendor payouts.
> * **payment-service:** Integrates with Razorpay for transaction handling.
> * **notification-service:** Broadcasts system emails and updates asynchronously.
> * **vendor-service:** Tracks registered merchant stores.
>
> We follow a **Database-per-Service** design, where each service owns its separate MySQL database. This ensures complete data separation, enabling teams to deploy and scale individual modules independently without schema conflicts."

---

## Part 2: Database Schema & Logical ER Structure

### Question: "Explain the database structure / ER model of your project."
**Answer:**
> "Since we follow a database-per-service pattern, we do not have a single shared database. Instead, we have independent schemas that relate logically:
> 1. **User Schema:** The `users` table holds user details, credentials, and their verification flags (e.g., `role`, `is_new_user`, `blocked`, `otp`).
> 2. **Vendor Schema:** The `vendors` table maps to the User ID and holds merchant store configurations.
> 3. **Product Schema:** The `products` table holds inventory counts and price metrics, associated with a `vendorId`. The `reviews` table maps to both `product_id` and `user_id`.
> 4. **Cart Schema:** The `carts` table connects a `userId` to a list of `cart_items` containing `product_id`, `quantity`, and price checkpoints.
> 5. **Order Schema:** The `orders` table tracks total amounts, status configurations (e.g., `PENDING`, `PAID`, `SHIPPED`), and joins with the `order_items` table. It also includes a `coupons` table for discounts and a `vendor_payouts` table to calculate merchant earnings per item.
> 6. **Payment Schema:** The `payments` table tracks transactions mapping to an `orderId`, storing Razorpay references (`razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`) and status indicators.
> 7. **Notification Schema:** The `notifications` table stores message records, titles, types, and read/unread flags indexed by `userId`."

---

## Part 3: Request Flow, API Gateway, and Service Registry

### Question: "Explain the flow of a user request through your microservices."
**Answer:**
> "When a user performs a checkout action, the request follows a strict synchronous and asynchronous pathway:
> 1. **Ingress:** The React SPA client calls `POST /api/orders/{userId}?address=...` targeting the API Gateway (port 8080).
> 2. **Routing:** The API Gateway validates the JWT authorization header. It then queries the Eureka Discovery Server for the active network address of the `ORDER-SERVICE`.
> 3. **Order Initialization:** The Gateway forwards the request to the Order Service.
> 4. **Synchronous Feign Calls:** The Order Service acts as an orchestrator, executing synchronous REST calls using **OpenFeign** clients:
>    * It calls the Cart Service to fetch the user's shopping cart items.
>    * It calls the Product Service to verify inventory stock and deduct counts.
>    * It calls the User Service to verify the user profile and update their 'new user' registration flag.
> 5. **Persistence:** The Order Service saves the order to its DB with a `PENDING` status.
> 6. **Payment Execution:** The client receives the order ID and initiates the payment flow by calling the Payment Service, which initializes a transaction with Razorpay.
> 7. **Asynchronous Notification:** Upon payment verification, a transaction success event is published to **Apache Kafka**. The Notification Service consumes this event asynchronously and sends out a confirmation email to the user."

### Question: "How do API Gateway and Eureka Server work in your application?"
**Answer:**
> "They work together to form our routing and discovery infrastructure:
> * **Netflix Eureka (`discovery-server`):** When any microservice boots (like the Cart Service), it registers its application name and host port (e.g., `CART-SERVICE` on port `8084`) with the Discovery Server. This registry is updated dynamically.
> * **Spring Cloud API Gateway (`api-gateway`):** Instead of exposing individual microservice ports directly to the web, the gateway acts as a reverse proxy. When a request comes in (e.g., `/api/cart/**`), the gateway checks Eureka for an active instance of `CART-SERVICE`, load-balances the request, and forwards it. This shields our internal network, manages global CORS configurations, and handles token validation."

---

## Part 4: Code Quality & Architecture

### Question: "How have you handled Logging, Global Exceptions, and Design Patterns?"
**Answer:**
> "We structured these cross-cutting concerns cleanly using Spring Boot best practices:
> * **Logging via Spring AOP:** We created a `LoggingAspect` class. Rather than writing duplicate log statements in every method, we define a Pointcut targeting all controllers and services. An `@Around` advice intercepts execution, automatically logging method entry parameters, execution results, and runtime exceptions.
> * **Global Exception Handling:** We implemented a `GlobalExceptionHandler` annotated with `@RestControllerAdvice`. It contains `@ExceptionHandler` methods that catch specific errors (like `RuntimeException` or generic `Exception`). It translates stack traces into a clean, client-friendly `ErrorResponse` JSON object containing timestamp, status code, and error messages.
> * **Design Patterns:** 
>   * **Circuit Breaker Pattern:** Implemented using **Resilience4j** (`@CircuitBreaker`) on remote calls. If the Product Service is down, the Order Service defaults to a fallback method to prevent thread blockage.
>   * **Observer / Event-Driven Pattern:** Executed via **Kafka** to push notifications asynchronously upon checkout.
>   * **MVC Pattern & Repository Pattern:** Organizes controller mapping, service logic, and database access mapping via Spring Data JPA."

### Question: "Explain your usage of Java 8 Features, AOP, and API testing."
**Answer:**
> "* **Java 8 Features:** We heavily use **Streams and Lambda Expressions** to process collection data. For example, during order placement, we stream cart items to build order item lists and use `Collectors.groupingBy()` combined with `summingDouble()` to calculate vendor payouts dynamically. We also use **Optional** wrapper types in our JPA repositories (like `Optional<Payment>`) to write null-safe lookup methods.
> * **AOP (Aspect-Oriented Programming):** We use Spring AOP to separate concerns. This keeps our core business logic free of boilerplate code like execution timers and entry/exit loggers.
> * **Postman/Swagger Testing:** We have pre-configured Postman JSON collections in our codebase. They contain configured environment variables, dynamic auth headers, and route tests. This enables automated regression testing on endpoints whenever backend logic is refactored."

---

## Part 5: Error Scenarios (Payment Failure)

### Question: "What will happen if a payment fails in your system?"
**Answer:**
> "Our payment integration with Razorpay is designed to fail gracefully without losing user state:
> 1. **Client Notification:** If the payment fails (e.g., card declined, user closes modal), the Razorpay SDK calls the `'payment.failed'` listener on the frontend. The screen shows a detailed failure message and enables a retry button.
> 2. **Cart Preservation:** The cart items are **not** cleared from the database. The client's shopping cart remains active so they do not have to rebuild their order.
> 3. **Order State:** The order remains in a `PENDING` state in the database.
> 4. **Inventory Restoration:** Because stock was deducted at checkout initialization, the inventory remains reserved for this pending order. To reconcile this, we schedule a background cleanup job that runs periodically. If an order remains in `PENDING` status past its expiration window (e.g., 15 minutes), the scheduler cancels the order and increments the product inventory counts back in the Product Service database."
