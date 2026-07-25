# Smart Cart PlantUML Diagram Templates

This document provides complete, customized **PlantUML** code templates representing the architecture, database schema, components, behavior, and design of the **Smart Cart** microservices ecosystem.

---

## 1. ER (Entity Relationship) Diagram
This diagram represents the logical entity relationships across all service-specific databases in the Smart Cart system.

```plantuml
@startuml SmartCart_ER_Diagram
!theme plain
skinparam roundcorner 5
skinparam class {
    BackgroundColor White
    ArrowColor #333333
    BorderColor #5D6D7E
}

entity "User (User DB)" as User {
    * id : Long [PK]
    --
    * name : String
    * email : String [Unique]
    * password : String
    * role : String (CUSTOMER, VENDOR, ADMIN)
    phone_number : String
    * is_new_user : Boolean
    * blocked : Boolean
    otp : String
    otp_expiry : Date
}

entity "Vendor (Vendor DB)" as Vendor {
    * id : Long [PK]
    --
    * userId : Long [FK -> User.id]
    * store_name : String
    description : String
    * status : String (ACTIVE, PENDING, BLOCKED)
}

entity "Product (Product DB)" as Product {
    * id : Long [PK]
    --
    * name : String
    description : String
    * price : Double
    * stock_quantity : Integer
    category : String
    image_url : String
    * vendorId : Long [FK -> Vendor.id]
}

entity "Review (Product DB)" as Review {
    * id : Long [PK]
    --
    * product_id : Long [FK -> Product.id]
    * user_id : Long [FK -> User.id]
    * rating : Integer
    comment : String
}

entity "Cart (Cart DB)" as Cart {
    * id : Long [PK]
    --
    * user_id : Long [FK -> User.id] [Unique]
    total_price : Double
}

entity "CartItem (Cart DB)" as CartItem {
    * id : Long [PK]
    --
    * cart_id : Long [FK -> Cart.id]
    * product_id : Long [FK -> Product.id]
    product_name : String
    price : Double
    quantity : Integer
}

entity "Order (Order DB)" as Order {
    * id : Long [PK]
    --
    * user_id : Long [FK -> User.id]
    total_amount : Double
    discount_amount : Double
    final_amount : Double
    address : String
    * status : String (PENDING, PAID, SHIPPED, DELIVERED, CANCELLED)
    payment_id : String
    tracking_number : String
    carrier : String
    created_at : Date
}

entity "OrderItem (Order DB)" as OrderItem {
    * id : Long [PK]
    --
    * order_id : Long [FK -> Order.id]
    * product_id : Long [FK -> Product.id]
    product_name : String
    price : Double
    quantity : Integer
    vendor_id : Long [FK -> Vendor.id]
}

entity "Coupon (Order DB)" as Coupon {
    * id : Long [PK]
    --
    * code : String [Unique]
    * discount_percentage : Double
    * expiry_date : Date
    * is_active : Boolean
}

entity "VendorPayout (Order DB)" as VendorPayout {
    * id : Long [PK]
    --
    * vendor_id : Long [FK -> Vendor.id]
    * order_id : Long [FK -> Order.id]
    amount : Double
    status : String (PENDING, PAID)
    created_at : Date
}

entity "Payment (Payment DB)" as Payment {
    * id : Long [PK]
    --
    * order_id : Long [FK -> Order.id]
    * user_id : Long [FK -> User.id]
    amount : Double
    currency : String
    razorpay_order_id : String
    razorpay_payment_id : String
    razorpay_signature : String
    payment_status : String
    created_at : Date
}

entity "Wishlist (Wishlist DB)" as Wishlist {
    * id : Long [PK]
    --
    * user_id : Long [FK -> User.id]
    * product_id : Long [FK -> Product.id]
}

entity "Notification (Notification DB)" as Notification {
    * id : Long [PK]
    --
    * user_id : Long [FK -> User.id]
    title : String
    message : String
    * type : String
    is_read : Boolean
    created_at : Date
}

'' Logical Relationships across microservices databases
User ||--o| Vendor : "has profile"
User ||--o| Cart : "owns"
User ||--o{ Order : "places"
User ||--o{ Review : "writes"
User ||--o{ Wishlist : "adds to"
User ||--o{ Payment : "authorizes"
User ||--o{ Notification : "receives"

Vendor ||--o{ Product : "supplies"
Vendor ||--o{ VendorPayout : "earns"
Vendor ||--o{ OrderItem : "fulfills items in"

Product ||--o{ Review : "receives"
Product ||--o{ CartItem : "referenced in"
Product ||--o{ OrderItem : "referenced in"
Product ||--o{ Wishlist : "referenced in"

Cart ||--|{ CartItem : "contains"
Order ||--|{ OrderItem : "contains"
Order ||--o| Payment : "associated payment"
Order ||--o{ VendorPayout : "triggers payout"

@enduml
```

---

## 2. Component Diagram
Illustrates the modular service blocks, interfaces, and boundary mappings.

```plantuml
@startuml SmartCart_Component_Diagram
!theme plain
skinparam componentStyle uml2
skinparam database {
    BackgroundColor #FADBD8
    BorderColor #C0392B
}
skinparam component {
    BackgroundColor #E8F8F5
    BorderColor #16A085
}

package "Client Layer" {
    [Web Frontend] as Frontend
    [Mobile App / Postman] as Client
}

package "Gateway & Registry" {
    [API Gateway] as Gateway
    [Eureka Discovery Server] as Eureka
}

package "Smart Cart Microservices" {
    [Auth Service] as AuthService
    [User Service] as UserService
    [Product Service] as ProductService
    [Cart Service] as CartService
    [Order Service] as OrderService
    [Payment Service] as PaymentService
    [Notification Service] as NotificationService
    [Vendor Service] as VendorService
    [Wishlist Service] as WishlistService
}

database "User DB" as UserDB
database "Product DB" as ProductDB
database "Cart DB" as CartDB
database "Order DB" as OrderDB
database "Payment DB" as PaymentDB
database "Notification DB" as NotificationDB
database "Vendor DB" as VendorDB
database "Wishlist DB" as WishlistDB

cloud "Razorpay Payment Gateway" as Razorpay

' Connection lines
Client --> Gateway : HTTP / REST (8080)
Frontend --> Gateway : HTTP / REST (8080)

Gateway ..> Eureka : Resolves Routes
AuthService ..> Eureka : Registers
UserService ..> Eureka : Registers
ProductService ..> Eureka : Registers
CartService ..> Eureka : Registers
OrderService ..> Eureka : Registers
PaymentService ..> Eureka : Registers
NotificationService ..> Eureka : Registers
VendorService ..> Eureka : Registers
WishlistService ..> Eureka : Registers

Gateway --> AuthService : /api/auth/**
Gateway --> UserService : /api/users/**
Gateway --> ProductService : /api/products/**
Gateway --> CartService : /api/cart/**
Gateway --> OrderService : /api/orders/**
Gateway --> PaymentService : /api/payments/**
Gateway --> VendorService : /api/vendors/**
Gateway --> WishlistService : /api/wishlist/**

' Inter-service Feign Communication
AuthService --> UserService : Feign: Get User Details
CartService --> ProductService : Feign: Verify Stock
OrderService --> CartService : Feign: Fetch Cart Items
OrderService --> ProductService : Feign: Verify Product Details
PaymentService --> OrderService : Feign: Update Order Status
PaymentService --> Razorpay : HTTPS API (Process Payment)

' DB Connections
UserService --> UserDB : JPA
ProductService --> ProductDB : JPA
CartService --> CartDB : JPA
OrderService --> OrderDB : JPA
PaymentService --> PaymentDB : JPA
NotificationService --> NotificationDB : JPA
VendorService --> VendorDB : JPA
WishlistService --> WishlistDB : JPA

@enduml
```

---

## 3. Class Diagram
Focuses on internal Spring Boot structural patterns (Controller, Service, Repository, DTO, and Feign Client) using the **Order Service** as a reference.

```plantuml
@startuml SmartCart_Class_Diagram
!theme plain
skinparam classAttributeIconSize 0

package "com.smartcart.orderservice.entity" {
    class Order {
        - id : Long
        - userId : Long
        - items : List<OrderItem>
        - totalAmount : Double
        - discountAmount : Double
        - finalAmount : Double
        - address : String
        - status : String
        - paymentId : String
        - trackingNumber : String
        - carrier : String
        - createdAt : Date
        + getId()
        + setId()
        + getItems()
        + calculateTotals()
    }

    class OrderItem {
        - id : Long
        - productId : Long
        - productName : String
        - price : Double
        - quantity : Integer
        - vendorId : Long
    }
    
    Order "1" *-- "many" OrderItem : contains
}

package "com.smartcart.orderservice.repository" {
    interface OrderRepository {
        + findByUserId(userId: Long) : List<Order>
        + findByStatus(status: String) : List<Order>
    }
}

package "com.smartcart.orderservice.dto" {
    class OrderRequest {
        + userId : Long
        + address : String
        + couponCode : String
    }
    class OrderResponse {
        + orderId : Long
        + totalAmount : Double
        + status : String
    }
}

package "com.smartcart.orderservice.service" {
    interface OrderService {
        + createOrder(request: OrderRequest) : Order
        + getOrderById(id: Long) : Order
        + getOrdersByUserId(userId: Long) : List<Order>
        + updateOrderStatus(id: Long, status: String) : Order
    }

    class OrderServiceImpl {
        - orderRepository : OrderRepository
        - cartClient : CartClient
        - productClient : ProductClient
        + createOrder(request: OrderRequest) : Order
    }
    
    OrderService <|.. OrderServiceImpl
    OrderServiceImpl --> OrderRepository : uses
}

package "com.smartcart.orderservice.client" {
    interface CartClient {
        + getCartByUserId(userId: Long) : CartDTO
        + clearCart(userId: Long) : void
    }
    
    interface ProductClient {
        + getProductById(id: Long) : ProductDTO
        + updateStock(id: Long, quantity: Integer) : void
    }
    
    OrderServiceImpl --> CartClient : calls
    OrderServiceImpl --> ProductClient : calls
}

package "com.smartcart.orderservice.controller" {
    class OrderController {
        - orderService : OrderService
        + createOrder(request: OrderRequest) : ResponseEntity<Order>
        + getOrder(id: Long) : ResponseEntity<Order>
    }
    
    OrderController --> OrderService : delegates to
}

@enduml
```

---

## 4. Architecture (Deployment & Runtime) Diagram
Details deployment servers, hosting layout, gateways, network nodes, and boundary integrations.

```plantuml
@startuml SmartCart_Architecture_Diagram
!theme plain
skinparam node {
    BackgroundColor #F2F4F4
    BorderColor #7F8C8D
}

node "Client Browser / Device" as client_dev {
    [React SPA Frontend] as react_ui
}

node "AWS Cloud (Public Subnet)" as aws_public {
    node "Load Balancer" as alb {
        [Spring Cloud API Gateway] as gateway_srv
    }
}

node "AWS Cloud (Private Subnet)" as aws_private {
    node "Discovery Cluster" {
        [Eureka Registry Server] as eureka_srv
    }

    node "Microservice Container Instance (ECS / EKS)" as ms_node {
        [User Service App] as user_app
        [Product Service App] as product_app
        [Cart Service App] as cart_app
        [Order Service App] as order_app
        [Payment Service App] as payment_app
        [Vendor Service App] as vendor_app
    }
    
    node "Database Tier" as db_node {
        database "MySQL Multi-AZ RDS" as mysql_db {
            [user_db]
            [product_db]
            [cart_db]
            [order_db]
            [payment_db]
            [vendor_db]
        }
    }
}

cloud "Razorpay Gateway" as razorpay_ext
cloud "Mailgun SMTP / AWS SES" as mail_ext

' Connections
react_ui --> gateway_srv : REST HTTPS (Port 443 / 8080)
gateway_srv --> eureka_srv : Dynamic routing queries
ms_node -up-> eureka_srv : Register & Discover (Port 8761)

gateway_srv --> user_app : forward /api/users
gateway_srv --> product_app : forward /api/products
gateway_srv --> cart_app : forward /api/cart
gateway_srv --> order_app : forward /api/orders
gateway_srv --> payment_app : forward /api/payments

user_app --> mysql_db : user_db
product_app --> mysql_db : product_db
cart_app --> mysql_db : cart_db
order_app --> mysql_db : order_db
payment_app --> mysql_db : payment_db
vendor_app --> mysql_db : vendor_db

payment_app --> razorpay_ext : External API Call
order_app --> mail_ext : SMTP Email trigger (Notifications)

@enduml
```

---

## 5. Use Case Diagram
Maps platform actors (Customer, Vendor, Admin) to their primary operations.

```plantuml
@startuml SmartCart_UseCase_Diagram
!theme plain
left to right direction
skinparam actorStyle awesome
skinparam usecase {
    BackgroundColor #EBF5FB
    BorderColor #2980B9
}

actor Customer
actor Vendor
actor Admin

rectangle "Smart Cart E-Commerce Platform" {
    ' Customer Use Cases
    usecase "Browse Products" as UC_Browse
    usecase "Add/Remove Items from Cart" as UC_Cart
    usecase "Apply Discount Coupon" as UC_Coupon
    usecase "Checkout & Place Order" as UC_Checkout
    usecase "Make Secure Payment" as UC_Payment
    usecase "View Order History" as UC_OrderHistory
    usecase "Review & Rate Products" as UC_Review
    usecase "Add to Wishlist" as UC_Wishlist
    
    ' Vendor Use Cases
    usecase "Register Store Profile" as UC_VendorReg
    usecase "Manage Products & Inventory" as UC_ManageProducts
    usecase "View Earnings & Payout Status" as UC_Payout
    
    ' Admin Use Cases
    usecase "Verify & Approve Vendors" as UC_VerifyVendor
    usecase "Block/Unblock Users" as UC_BlockUser
    usecase "System Configuration" as UC_Config
}

Customer --> UC_Browse
Customer --> UC_Cart
Customer --> UC_Coupon
Customer --> UC_Checkout
Customer --> UC_Payment
Customer --> UC_OrderHistory
Customer --> UC_Review
Customer --> UC_Wishlist

Vendor --> UC_VendorReg
Vendor --> UC_ManageProducts
Vendor --> UC_Payout

Admin --> UC_VerifyVendor
Admin --> UC_BlockUser
Admin --> UC_Config

' Relations
UC_Checkout ..> UC_Payment : <<include>>
UC_Checkout ..> UC_Coupon : <<extend>>
UC_ManageProducts <|-- UC_Browse : extends

@enduml
```

---

## 6. Activity / Flow Diagram
Details the checkout process step-by-step, showing business logic splits and payment branches.

```plantuml
@startuml SmartCart_Checkout_Activity_Flow
!theme plain
skinparam conditionStyle inside
skinparam Activity {
    BackgroundColor #FDFEFE
    BorderColor #1A5276
}

start
:Customer clicks 'Checkout' on Frontend;
:Order Service fetches cart items via Feign from Cart Service;
if (Is Cart Empty?) then (yes)
  :Show "Cart is empty" error;
  stop
else (no)
  :Order Service calls Product Service to verify current stock levels;
  if (Are all items in stock?) then (no)
    :Show "Some items are out of stock" error;
    stop
  else (yes)
    :Order Service checks if Coupon is applied;
    if (Coupon Code provided?) then (yes)
      :Retrieve coupon details;
      if (Is coupon active & not expired?) then (yes)
        :Apply percentage discount;
      else (no)
        :Show "Invalid or Expired Coupon" message;
        :Proceed without discount;
      endif
    else (no)
    endif
    :Calculate Total Amount, Discount, and Final Amount;
    :Create Order record with PENDING status;
    :Redirect to Payment flow (Razorpay SDK initialization);
    
    partition "Payment Flow" {
      :Client enters payment info on Razorpay UI;
      :Razorpay verifies credentials and processes payment;
      if (Payment Successful?) then (yes)
        :Razorpay returns transaction details (PaymentId, Signature);
        :Payment Service captures callback details;
        :Verify Razorpay Signature;
        if (Signature Verified?) then (yes)
          :Update Payment status to SUCCESS;
          :Update Order status to PAID;
          :Product Service decrements stock levels;
          :Cart Service clears user's cart;
          :Record Vendor Payout logs for each vendor in order items;
          :Trigger Notification Service to send Order Confirmation email;
          :Show "Order Placed Successfully" screen;
        else (no)
          :Mark Payment as FAILED;
          :Update Order status to PAYMENT_FAILED;
          :Show payment verification error;
        endif
      else (no)
        :Update Order status to CANCELLED/FAILED;
        :Show "Payment Failed" retry screen;
      endif
    }
  endif
endif
stop
@enduml
```

---

## 7. Sequence Diagram
Maps synchronous Feign client and asynchronous boundary service calls when a checkout request takes place.

```plantuml
@startuml SmartCart_Checkout_Sequence_Diagram
!theme plain
autonumber
skinparam BoxPadding 10
skinparam ParticipantPadding 10

actor Customer
participant "Web Frontend" as UI
participant "API Gateway" as Gateway
box "Smart Cart Microservices" #F5EEF8
participant "Order Service" as Order
participant "Cart Service" as Cart
participant "Product Service" as Product
participant "Payment Service" as Payment
participant "Notification Service" as Notification
end box
participant "Razorpay API" as Razorpay

Customer -> UI : Click "Place Order"
activate UI
UI -> Gateway : POST /api/orders/create (OrderRequest)
activate Gateway
Gateway -> Order : Route to Order Service
activate Order

' Fetch Cart
Order -> Cart : Feign: getCartByUserId(userId)
activate Cart
Cart --> Order : Return Cart Details (items, total)
deactivate Cart

' Verify Stock
loop each item in order
    Order -> Product : Feign: verifyProductAndStock(productId, qty)
    activate Product
    Product --> Order : Return validation success & vendor details
    deactivate Product
end

' Calculate & Save Order
Order -> Order : Apply coupon if applicable
Order -> Order : Calculate totals & Save Order as "PENDING"
Order --> Gateway : Return Order Entity (id, finalAmount)
deactivate Order
Gateway --> UI : Return Order details
deactivate Gateway

' Initiate Payment
UI -> UI : Initialize Razorpay Checkout Modal
UI -> Customer : Prompt Payment Form
Customer -> UI : Submit payment details (OTP, Card info)
UI -> Razorpay : Send payment request directly
activate Razorpay
Razorpay --> UI : Return razorpay_payment_id, razorpay_order_id, razorpay_signature
deactivate Razorpay

' Verify Payment
UI -> Gateway : POST /api/payments/verify (PaymentVerificationRequest)
activate Gateway
Gateway -> Payment : Route to Payment Service
activate Payment
Payment -> Payment : Compute HMAC SHA256 & verify signature
alt Signature is valid
    Payment -> Order : Feign: updateOrderStatus(orderId, "PAID")
    activate Order
    
    ' Clear Cart & Update Stock
    Order -> Cart : Feign: clearCart(userId)
    activate Cart
    Cart --> Order : void
    deactivate Cart
    
    loop each item
        Order -> Product : Feign: decrementStock(productId, quantity)
        activate Product
        Product --> Order : void
        deactivate Product
    end
    
    Order -> Order : Generate VendorPayout records
    Order --> Payment : Status updated successfully
    deactivate Order
    
    Payment -> Notification : Trigger Order Confirmation Email (userId, orderId)
    activate Notification
    Notification --> Payment : Sent
    deactivate Notification
    
    Payment --> Gateway : Payment Verified Success
    Gateway --> UI : Order Success Screen
    UI -> Customer : Show Order Confirmation Number
else Signature is invalid
    Payment -> Order : Feign: updateOrderStatus(orderId, "PAYMENT_FAILED")
    activate Order
    Order --> Payment
    deactivate Order
    Payment --> Gateway : Payment Verification Failed
    deactivate Payment
    Gateway --> UI : Show payment failure error
    deactivate Gateway
    UI -> Customer : Display payment failure / retry payment
end
deactivate UI

@enduml
```

---

## 8. Entity Diagram (Domain Model & Aggregates)
Illustrates Bounded Contexts, Aggregates, Entities, and Value Objects.

```plantuml
@startuml SmartCart_Domain_Aggregates_Diagram
!theme plain
skinparam packageStyle Frame
skinparam class {
    BackgroundColor #FAFAFA
    BorderColor #5D6D7E
}

package "User Bounded Context" as UserBC {
    class User <<Aggregate Root>> {
        id : Long
        name : String
        email : String
        password : String
        role : Role
        phone : String
        blocked : Boolean
    }
    enum Role {
        CUSTOMER
        VENDOR
        ADMIN
    }
    User +-- Role
}

package "Vendor Bounded Context" as VendorBC {
    class Vendor <<Aggregate Root>> {
        id : Long
        userId : Long
        storeName : String
        description : String
        status : VendorStatus
    }
    enum VendorStatus {
        ACTIVE
        PENDING
        BLOCKED
    }
    Vendor +-- VendorStatus
}

package "Product Bounded Context" as ProductBC {
    class Product <<Aggregate Root>> {
        id : Long
        vendorId : Long
        name : String
        description : String
        price : Money
        stock : StockQuantity
        category : String
        imageUrl : String
    }
    class Review <<Entity>> {
        id : Long
        userId : Long
        rating : Integer
        comment : String
    }
    Product "1" *-- "many" Review
}

package "Cart Bounded Context" as CartBC {
    class Cart <<Aggregate Root>> {
        id : Long
        userId : Long
        totalPrice : Money
    }
    class CartItem <<Entity>> {
        id : Long
        productId : Long
        productName : String
        price : Money
        quantity : Integer
    }
    Cart "1" *-- "many" CartItem
}

package "Order Bounded Context" as OrderBC {
    class Order <<Aggregate Root>> {
        id : Long
        userId : Long
        totalAmount : Money
        discountAmount : Money
        finalAmount : Money
        address : Address
        status : OrderStatus
        tracking : TrackingInfo
    }
    class OrderItem <<Entity>> {
        id : Long
        productId : Long
        productName : String
        price : Money
        quantity : Integer
        vendorId : Long
    }
    class Coupon <<Entity>> {
        id : Long
        code : String
        discountPercentage : Double
        expiryDate : Date
    }
    class VendorPayout <<Entity>> {
        id : Long
        vendorId : Long
        amount : Money
        status : PayoutStatus
    }
    Order "1" *-- "many" OrderItem
    Order --> Coupon : references
    Order "1" *-- "many" VendorPayout
}

package "Payment Bounded Context" as PaymentBC {
    class Payment <<Aggregate Root>> {
        id : Long
        orderId : Long
        userId : Long
        amount : Money
        gatewayDetails : RazorpayDetails
        status : PaymentStatus
    }
}

@enduml
```
