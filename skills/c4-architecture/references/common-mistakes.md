# C4 模型常见误区与避坑指南

本指南总结了绘制 C4 架构图时最常见的反模式与错误，并给出对应的正确示范。

## 抽象层级误区

### 1. 混淆容器（Container）与组件（Component）

**问题所在**：
容器是**可独立部署的运行单元**（应用、服务、数据库）；组件是**容器内部不可独立部署的代码结构**（模块、类、包）。

**错误示范 —— 将 Java 类画成容器**：
```mermaid
C4Container
  title WRONG: Class as Container

  Container(userController, "UserController", "Java Class", "Handles user requests")
  Container(userService, "UserService", "Java Class", "Business logic")
  ContainerDb(db, "Database", "PostgreSQL", "User data")

  Rel(userController, userService, "Calls")
  Rel(userService, db, "Queries")
```

**正确示范 —— 将类作为容器内部的组件**：
```mermaid
C4Component
  title CORRECT: Classes as Components

  ContainerDb(db, "Database", "PostgreSQL", "User data")

  Container_Boundary(api, "User API Service") {
    Component(userController, "UserController", "Spring MVC", "REST endpoints")
    Component(userService, "UserService", "Spring Bean", "Business logic")
    Component(userRepo, "UserRepository", "JPA", "Data access")
  }

  Rel(userController, userService, "Calls")
  Rel(userService, userRepo, "Uses")
  Rel(userRepo, db, "Queries", "JDBC")
```

### 2. 臆造未定义的抽象层级

**问题所在**：
C4 明确只定义了四个层级，不要自行发明“子组件”、“模块层”等随意层级。

**错误示范**：
- Level 3.5：“子组件（Subcomponents）”
- Level 2.5：“微服务组（Microservice groups）”
- 自定义层级，如“包（packages）”或“模块（modules）”

**正确示范**：
严格遵循 Person、Software System、Container、Component 四层概念。若需更细颗粒度，就已经进入 Level 4（Code），应使用 UML 类图表达。

### 3. 使用含糊的“子系统（Subsystem）”概念

**问题所在**：
“子系统”语义模糊：它究竟是系统、容器还是组件？

**错误示范**：
```
Subsystem(orders, "Order Subsystem", "Handles orders")
```

**正确示范 —— 明确具体层级**：
```
System(orderSystem, "Order System", "Handles order lifecycle")
# OR
Container(orderService, "Order Service", "Java", "Order processing API")
# OR
Component(orderProcessor, "Order Processor", "Spring Bean", "Order business logic")
```

## 共享代码库误区

**问题所在**：
把共享代码库画成容器，会误导读者以为它是一个独立运行的服务。代码库是打包进各个应用程序内部的，而非单独部署。

**错误示范 —— 将代码库画成独立容器**：
```mermaid
C4Container
  title WRONG: Library as Container

  Container(serviceA, "Service A", "Java")
  Container(serviceB, "Service B", "Java")
  Container(sharedLib, "Shared Utils Library", "Java", "Common utilities")

  Rel(serviceA, sharedLib, "Uses")
  Rel(serviceB, sharedLib, "Uses")
```

**正确示范 —— 在各自服务内部体现代码库**：
```mermaid
C4Component
  title CORRECT: Library in Each Service

  Container_Boundary(serviceA, "Service A") {
    Component(controllerA, "Controller", "Spring MVC")
    Component(utilsA, "Shared Utils", "Java Library", "Bundled copy")
  }

  Container_Boundary(serviceB, "Service B") {
    Component(controllerB, "Controller", "Spring MVC")
    Component(utilsB, "Shared Utils", "Java Library", "Bundled copy")
  }
```

或者干脆在架构图中省略共享库，因为它通常只属于实现细节。

## 消息中间件误区

### 单一消息总线反模式

**问题所在**：
把 Kafka/RabbitMQ 画成单个容器，会产生误导性的“中心辐射（hub and spoke）”图，完全掩盖服务之间真实的数据流向。

**错误示范 —— 中心化消息总线**：
```mermaid
C4Container
  title WRONG: Central Message Bus

  Container(orderSvc, "Order Service", "Java")
  Container(inventorySvc, "Inventory Service", "Java")
  Container(paymentSvc, "Payment Service", "Java")
  ContainerQueue(kafka, "Kafka", "Event Streaming", "Message bus")

  Rel(orderSvc, kafka, "Publishes/Subscribes")
  Rel(inventorySvc, kafka, "Publishes/Subscribes")
  Rel(paymentSvc, kafka, "Publishes/Subscribes")
```

**正确示范 —— 拆分展示具体 Topic**：
```mermaid
C4Container
  title CORRECT: Individual Topics

  Container(orderSvc, "Order Service", "Java", "Creates orders")
  Container(inventorySvc, "Inventory Service", "Java", "Manages stock")
  Container(paymentSvc, "Payment Service", "Java", "Processes payments")

  ContainerQueue(orderCreated, "order.created", "Kafka", "New orders")
  ContainerQueue(stockReserved, "stock.reserved", "Kafka", "Stock events")
  ContainerQueue(paymentComplete, "payment.complete", "Kafka", "Payment events")

  Rel(orderSvc, orderCreated, "Publishes")
  Rel(inventorySvc, orderCreated, "Consumes")
  Rel(inventorySvc, stockReserved, "Publishes")
  Rel(paymentSvc, stockReserved, "Consumes")
  Rel(paymentSvc, paymentComplete, "Publishes")
  Rel(orderSvc, paymentComplete, "Consumes")
```

**替代方案 —— 将 Topic 标注在关系连线上**：
```mermaid
C4Container
  title ALTERNATIVE: Topics as Labels

  Container(orderSvc, "Order Service", "Java")
  Container(inventorySvc, "Inventory Service", "Java")
  Container(paymentSvc, "Payment Service", "Java")

  Rel(orderSvc, inventorySvc, "order.created", "Kafka")
  Rel(inventorySvc, paymentSvc, "stock.reserved", "Kafka")
  Rel(paymentSvc, orderSvc, "payment.complete", "Kafka")
```

## 外部系统误区

### 暴露外部系统的内部细节

**问题所在**：
你无法控制外部系统的内部实现。把外部系统的内部组件画出来既会制造虚假耦合，又会很快过时。

**错误示范 —— 展开外部系统内部结构**：
```mermaid
C4Container
  title WRONG: External System Internals

  Container(myApp, "My App", "Node.js")

  System_Boundary(stripe, "Stripe") {
    Container(stripeApi, "Stripe API", "Ruby")
    Container(stripeWorker, "Payment Worker", "Java")
    ContainerDb(stripeDb, "Payment DB", "MySQL")
  }

  Rel(myApp, stripeApi, "Charges cards")
```

**正确示范 —— 将外部系统视为黑盒**：
```mermaid
C4Context
  title CORRECT: External System Black Box

  Container(myApp, "My App", "Node.js", "E-commerce backend")
  System_Ext(stripe, "Stripe", "Payment processing platform")

  Rel(myApp, stripe, "Processes payments", "REST API")
```

## 元数据与说明误区

### 1. 删除类型标签

**问题所在**：
为了“简化”画面而去掉元素类型标签（Container、Component、System）会导致歧义。

**错误示范**：
```
Box(api, "API")  # What is this? System? Container? Component?
```

**正确示范**：
```
Container(api, "API Application", "Spring Boot", "REST API backend")
```

### 2. 缺少职责描述

**问题所在**：
没有描述的元素会迫使读者靠猜来理解它的作用。

**错误示范**：
```
Container(svc, "Service", "Java")
```

**正确示范**：
```
Container(orderSvc, "Order Service", "Spring Boot", "Manages order lifecycle and fulfillment")
```

### 3. 关系标签过于笼统

**问题所在**：
“使用（uses）”、“通信（communicates with）”这类标签无法说明传递了什么数据、出于什么目的。

**错误示范**：
```
Rel(frontend, api, "Uses")
Rel(api, db, "Accesses")
```

**正确示范**：
```
Rel(frontend, api, "Fetches products, submits orders", "JSON/HTTPS")
Rel(api, db, "Reads/writes order data", "JDBC")
```

## 图表范围误区

### 1. 未按受众调整粒度

**问题所在**：
把 Level 4 代码图拿给管理层看，或者只给需要落地细节的开发者看 Level 1 上下文图。

| 受众 | 合适层级 |
|------|----------|
| 管理层 | 仅 Level 1（Context） |
| 产品经理 | Level 1–2 |
| 架构师 | Level 1–3 |
| 开发者 | 按需覆盖所有层级 |
| DevOps | Level 2 + 部署图（Deployment） |

### 2. 默认把四层全画完

**问题所在**：
并非每个系统都需要全部四层。Level 3（Component）和 Level 4（Code）在很多场景下并无额外价值。

**建议策略**：
- **始终创建**：上下文图（L1）与容器图（L2）
- **确有价值再创建**：针对复杂容器补充组件图（L3）
- **极少手绘**：代码图（L4）—— 交给 IDE 自动生成即可

### 3. 单图元素过多

**问题所在**：
元素超过 20 个的架构图几乎无法阅读。

**Simon Brown 的建议**：“如果一张有十几个方框的图已经难以理解，那就别画有十几个方框的图！”

**解决思路**：
- 按限界上下文（Bounded Context）或业务域拆分
- 为每个服务单独绘制图表
- 只展示单个服务及其直接依赖
- 用多张聚焦的小图取代一张大而全的总图

## 箭头误区

### 1. 滥用双向箭头

**问题所在**：
双向箭头语义不清：到底是谁发起的调用？双向分别流转什么数据？

**错误示范**：
```
BiRel(frontend, api, "Data")  # Ambiguous direction
```

**正确示范**：
```
Rel(frontend, api, "Requests products", "JSON/HTTPS")
Rel(api, frontend, "Returns product data", "JSON/HTTPS")
```

或者仅从调用发起方的视角标注单向箭头：
```
Rel(frontend, api, "Fetches products", "JSON/HTTPS")
```

### 2. 箭头缺少标签

**问题所在**：
不写标签的箭头会让读者无从判断元素之间的交互内容。

**错误示范**：
```
Rel(orderSvc, paymentSvc)
```

**正确示范**：
```
Rel(orderSvc, paymentSvc, "Requests payment authorization", "gRPC")
```

## 部署图误区

### 1. 在容器图中混入部署细节

**问题所在**：
容器图应聚焦逻辑架构，而非物理或云基础设施细节。

**错误示范 —— 容器图中混入基础设施**：
```mermaid
C4Container
  title WRONG: Infrastructure in Container Diagram

  Container(api1, "API (Instance 1)", "Java", "Primary")
  Container(api2, "API (Instance 2)", "Java", "Replica")
  Container(api3, "API (Instance 3)", "Java", "Replica")
  Container(lb, "Load Balancer", "HAProxy", "Distributes traffic")
  ContainerDb(primary, "Primary DB", "PostgreSQL", "Write")
  ContainerDb(replica, "Read Replica", "PostgreSQL", "Read")
```

**正确示范 —— 用部署图表达基础设施**：
```mermaid
C4Deployment
  title CORRECT: Deployment Diagram for Infrastructure

  Deployment_Node(lb, "Load Balancer", "AWS ALB") {
    Container(alb, "ALB", "AWS", "Traffic distribution")
  }

  Deployment_Node(ecs, "ECS Cluster", "Fargate") {
    Container(api1, "API Instance 1", "Spring Boot")
    Container(api2, "API Instance 2", "Spring Boot")
    Container(api3, "API Instance 3", "Spring Boot")
  }

  Deployment_Node(rds, "RDS", "Multi-AZ") {
    ContainerDb(primary, "Primary", "PostgreSQL")
    ContainerDb(replica, "Replica", "PostgreSQL")
  }
```

### 2. 缺少环境上下文

**问题所在**：
部署图必须明确所描述的环境（生产、预发还是开发环境）。

**错误示范**：
```
C4Deployment
  title Deployment Diagram  # Which environment?
```

**正确示范**：
```
C4Deployment
  title Deployment Diagram - Production (AWS us-east-1)
```

## 一致性误区

### 1. 跨图表的记号与命名不一致

**问题所在**：
同一元素在不同图表中混用不同颜色、形状或术语。

**错误示范**：
- 上下文图：“Payment System”（蓝色）
- 容器图：“Payment Service”（绿色）
- 组件图：“Payment Module”（红色）

**正确示范**：
在整套架构图中保持命名、配色与样式统一，并为团队建立统一的绘图规范。

### 2. 缺少图例说明

**问题所在**：
默认读者不用说明就能看懂自定义记号含义。

**解决思路**：
始终附上说明颜色、形状和线型的图例，哪怕元素看起来“显而易见”。

## 架构决策记录误区

### 在图表中展示决策过程

**问题所在**：
架构图应展示决策的**最终结果**，而不是决策推演过程。

**错误做法**：
在图表中标注“方案 A vs 方案 B”。

**正确做法**：
- 将决策过程与权衡单独记录在架构决策记录（ADR）中
- 将 ADR 与对应架构图互相链接
- 架构图说明“选定了什么架构”，ADR 说明“为什么这么选”

## 速查清单

定稿任何 C4 架构图前，逐项核对：

- [ ] 每个元素均具备名称、类型、技术栈（如适用）和职责描述
- [ ] 所有箭头均为单向，且配有动词短语标签
- [ ] 关系连线标注了技术或通信协议
- [ ] 图表包含清晰具体的标题
- [ ] 元素数量控制在 20 个以内（理想情况不超过 15 个）
- [ ] 抽象层级契合目标受众
- [ ] 容器均为可独立部署单元，组件为不可独立部署单元
- [ ] 外部系统统一作为黑盒表达
- [ ] 消息 Topic 逐一拆开展示（不画成单一消息总线）
- [ ] 容器图中未混入基础设施部署细节
- [ ] 与同套文档中的其他图表保持命名和风格一致
