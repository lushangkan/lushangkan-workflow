---
name: c4-architecture
description: "使用 C4 模型的 Mermaid 图表生成软件架构文档。适用于需要绘制架构图、编写系统架构文档、可视化软件结构、创建 C4 图表，或生成上下文图/容器图/组件图/部署图的场景。触发词包括：架构图、C4 图、系统上下文、容器图、组件图、部署图、'architecture diagram'、'C4 diagram'、'system context'、'container diagram'、'component diagram'、'deployment diagram'、'document architecture'、'visualize architecture'。"
---

# C4 架构文档

使用 Mermaid 语法的 C4 模型图表生成软件架构文档。

## 工作流程

1. **明确范围** —— 根据目标受众确定需要哪些 C4 层级
2. **分析代码库** —— 探索系统以识别组件、容器及其交互关系
3. **生成图表** —— 在合适的抽象层级上生成 Mermaid C4 图表
4. **沉淀文档** —— 将图表写入 Markdown 文件并补充必要的背景说明

## C4 图表层级

根据文档需求选择合适的层级：

| 层级 | 图表类型 | 目标受众 | 展示内容 | 何时创建 |
|------|----------|----------|----------|----------|
| 1 | **C4Context** | 所有人 | 系统本身 + 外部参与方 | 始终创建（必选） |
| 2 | **C4Container** | 技术人员 | 应用、数据库、服务 | 始终创建（必选） |
| 3 | **C4Component** | 开发者 | 容器内部组件 | 仅在确有价值时创建 |
| 4 | **C4Deployment** | DevOps | 基础设施与部署节点 | 面向生产系统 |
| - | **C4Dynamic** | 技术人员 | 请求流转链路（带序号） | 面向复杂业务流程 |

**核心原则**：“对大多数软件开发团队而言，上下文图（Context）+ 容器图（Container）已经足够。”只有在确实能带来清晰价值时，才补充组件图或代码级图表。

## 快速上手示例

### 系统上下文图（Level 1）
```mermaid
C4Context
  title System Context - Workout Tracker

  Person(user, "User", "Tracks workouts and exercises")
  System(app, "Workout Tracker", "Vue PWA for tracking strength and CrossFit workouts")
  System_Ext(browser, "Web Browser", "Stores data in IndexedDB")

  Rel(user, app, "Uses")
  Rel(app, browser, "Persists data to", "IndexedDB")
```

### 容器图（Level 2）
```mermaid
C4Container
  title Container Diagram - Workout Tracker

  Person(user, "User", "Tracks workouts")

  Container_Boundary(app, "Workout Tracker PWA") {
    Container(spa, "SPA", "Vue 3, TypeScript", "Single-page application")
    Container(pinia, "State Management", "Pinia", "Manages application state")
    ContainerDb(indexeddb, "IndexedDB", "Dexie", "Local workout storage")
  }

  Rel(user, spa, "Uses")
  Rel(spa, pinia, "Reads/writes state")
  Rel(pinia, indexeddb, "Persists", "Dexie ORM")
```

### 组件图（Level 3）
```mermaid
C4Component
  title Component Diagram - Workout Feature

  Container(views, "Views", "Vue Router pages")

  Container_Boundary(workout, "Workout Feature") {
    Component(useWorkout, "useWorkout", "Composable", "Workout execution state")
    Component(useTimer, "useTimer", "Composable", "Timer state machine")
    Component(workoutRepo, "WorkoutRepository", "Dexie", "Workout persistence")
  }

  Rel(views, useWorkout, "Uses")
  Rel(useWorkout, useTimer, "Controls")
  Rel(useWorkout, workoutRepo, "Saves to")
```

### 动态图（请求链路）
```mermaid
C4Dynamic
  title Dynamic Diagram - User Sign In Flow

  ContainerDb(db, "Database", "PostgreSQL", "User credentials")
  Container(spa, "Single-Page App", "React", "Banking UI")

  Container_Boundary(api, "API Application") {
    Component(signIn, "Sign In Controller", "Express", "Auth endpoint")
    Component(security, "Security Service", "JWT", "Validates credentials")
  }

  Rel(spa, signIn, "1. Submit credentials", "JSON/HTTPS")
  Rel(signIn, security, "2. Validate")
  Rel(security, db, "3. Query user", "SQL")

  UpdateRelStyle(spa, signIn, $textColor="blue", $offsetY="-30")
```

### 部署图
```mermaid
C4Deployment
  title Deployment Diagram - Production

  Deployment_Node(browser, "Customer Browser", "Chrome/Firefox") {
    Container(spa, "SPA", "React", "Web application")
  }

  Deployment_Node(aws, "AWS Cloud", "us-east-1") {
    Deployment_Node(ecs, "ECS Cluster", "Fargate") {
      Container(api, "API Service", "Node.js", "REST API")
    }
    Deployment_Node(rds, "RDS", "db.r5.large") {
      ContainerDb(db, "Database", "PostgreSQL", "Application data")
    }
  }

  Rel(spa, api, "API calls", "HTTPS")
  Rel(api, db, "Reads/writes", "JDBC")
```

## 元素语法

### 人员与系统
```
Person(alias, "Label", "Description")
Person_Ext(alias, "Label", "Description")       # External person
System(alias, "Label", "Description")
System_Ext(alias, "Label", "Description")       # External system
SystemDb(alias, "Label", "Description")         # Database system
SystemQueue(alias, "Label", "Description")      # Queue system
```

### 容器
```
Container(alias, "Label", "Technology", "Description")
Container_Ext(alias, "Label", "Technology", "Description")
ContainerDb(alias, "Label", "Technology", "Description")
ContainerQueue(alias, "Label", "Technology", "Description")
```

### 组件
```
Component(alias, "Label", "Technology", "Description")
Component_Ext(alias, "Label", "Technology", "Description")
ComponentDb(alias, "Label", "Technology", "Description")
```

### 边界
```
Enterprise_Boundary(alias, "Label") { ... }
System_Boundary(alias, "Label") { ... }
Container_Boundary(alias, "Label") { ... }
Boundary(alias, "Label", "type") { ... }
```

### 关系
```
Rel(from, to, "Label")
Rel(from, to, "Label", "Technology")
BiRel(from, to, "Label")                        # Bidirectional
Rel_U(from, to, "Label")                        # Upward
Rel_D(from, to, "Label")                        # Downward
Rel_L(from, to, "Label")                        # Leftward
Rel_R(from, to, "Label")                        # Rightward
```

### 部署节点
```
Deployment_Node(alias, "Label", "Type", "Description") { ... }
Node(alias, "Label", "Type", "Description") { ... }  # Shorthand
```

## 样式与布局

### 布局配置
```
UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```
- `$c4ShapeInRow` —— 每行显示的元素数量（默认：4）
- `$c4BoundaryInRow` —— 每行显示的边界数量（默认：2）

### 元素样式
```
UpdateElementStyle(alias, $fontColor="red", $bgColor="grey", $borderColor="red")
```

### 关系样式
```
UpdateRelStyle(from, to, $textColor="blue", $lineColor="blue", $offsetX="5", $offsetY="-10")
```
使用 `$offsetX` 和 `$offsetY` 调整关系标签位置，解决文字重叠问题。

## 最佳实践

### 基本规则

1. **每个元素都必须包含**：名称（Name）、类型（Type）、技术栈（Technology，如适用）和职责描述（Description）
2. **只使用单向箭头** —— 双向箭头容易产生调用方向歧义
3. **关系标签使用具体动词短语** —— 如“通过……发送邮件”、“读取自……”，避免笼统地只写“使用”
4. **标注通信协议或技术** —— 如 "JSON/HTTPS"、"JDBC"、"gRPC"
5. **单图元素不超过 20 个** —— 复杂系统应拆分为多张聚焦的图表

### 清晰度指南

1. **从第 1 层起步** —— 先用上下文图划定系统边界
2. **每文件一张图** —— 让每张图聚焦于单一抽象层级
3. **使用语义化别名** —— 使用表意明确的别名（如 `orderService`，而不是 `s1`）
4. **描述简明扼要** —— 尽量将说明控制在精炼短语内（英文约 50 字符以内）
5. **始终添加标题** —— 例如“System Context diagram for [System Name]”或对应的中文标题

### 需避免的反模式

详细反模式请参阅 [references/common-mistakes.md](references/common-mistakes.md)：
- 混淆容器（可独立部署）与组件（不可独立部署）
- 将共享代码库建模为独立容器
- 把消息中间件画成一个大黑盒容器，而不是拆分为具体的 Topic/队列
- 臆造未定义的抽象层级（例如“子组件”）
- 为了“简化”图表而删掉元素类型标签

## 微服务建模指南

### 单团队负责
将每个微服务建模为**容器**（或容器组）：
```mermaid
C4Container
  title Microservices - Single Team

  System_Boundary(platform, "E-commerce Platform") {
    Container(orderApi, "Order Service", "Spring Boot", "Order processing")
    ContainerDb(orderDb, "Order DB", "PostgreSQL", "Order data")
    Container(inventoryApi, "Inventory Service", "Node.js", "Stock management")
    ContainerDb(inventoryDb, "Inventory DB", "MongoDB", "Stock data")
  }
```

### 多团队负责
当微服务分属不同团队维护时，将其提升为独立的**软件系统**：
```mermaid
C4Context
  title Microservices - Multi-Team

  Person(customer, "Customer", "Places orders")
  System(orderSystem, "Order System", "Team Alpha")
  System(inventorySystem, "Inventory System", "Team Beta")
  System(paymentSystem, "Payment System", "Team Gamma")

  Rel(customer, orderSystem, "Places orders")
  Rel(orderSystem, inventorySystem, "Checks stock")
  Rel(orderSystem, paymentSystem, "Processes payment")
```

### 事件驱动架构
将具体的 Topic/队列分别建模为容器，不要画成一个笼统的 "Kafka" 方块：
```mermaid
C4Container
  title Event-Driven Architecture

  Container(orderService, "Order Service", "Java", "Creates orders")
  Container(stockService, "Stock Service", "Java", "Manages inventory")
  ContainerQueue(orderTopic, "order.created", "Kafka", "Order events")
  ContainerQueue(stockTopic, "stock.reserved", "Kafka", "Stock events")

  Rel(orderService, orderTopic, "Publishes to")
  Rel(stockService, orderTopic, "Subscribes to")
  Rel(stockService, stockTopic, "Publishes to")
  Rel(orderService, stockTopic, "Subscribes to")
```

## 输出位置

架构文档统一写入 `docs/architecture/` 目录，并遵循以下命名约定：
- `c4-context.md` —— 系统上下文图
- `c4-containers.md` —— 容器图
- `c4-components-{feature}.md` —— 按功能模块划分的组件图
- `c4-deployment.md` —— 部署图
- `c4-dynamic-{flow}.md` —— 针对特定流程的动态图

## 按受众选择合适粒度

| 受众 | 推荐图表 |
|------|----------|
| 管理层 | 仅系统上下文图（Context） |
| 产品经理 | 上下文图 + 容器图 |
| 架构师 | 上下文图 + 容器图 + 核心组件图 |
| 开发者 | 按需覆盖所有层级 |
| DevOps | 容器图 + 部署图 |

## 参考文档

- [references/c4-syntax.md](references/c4-syntax.md) —— 完整的 Mermaid C4 语法参考
- [references/common-mistakes.md](references/common-mistakes.md) —— 需规避的常见反模式
- [references/advanced-patterns.md](references/advanced-patterns.md) —— 微服务、事件驱动与部署架构模式
