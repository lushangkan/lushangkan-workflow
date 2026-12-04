# C4 架构文档 Skill

使用 Mermaid 语法的 C4 模型图表生成软件架构文档。

## 用途

本 Skill 帮助你使用 C4（Context、Container、Component、Code）模型编写专业的软件架构文档。它能生成不同抽象层级的 Mermaid 图表来可视化系统架构，方便向不同受众清晰传达设计决策。

## 适用场景

当你需要完成以下任务时使用本 Skill：

- 为项目文档创建架构图
- 可视化软件结构与组件关系
- 面向不同受众（管理层、开发者、DevOps）编写系统架构文档
- 生成 C4 上下文图（Context）、容器图（Container）、组件图（Component）或部署图（Deployment）
- 创建展示请求链路的动态图（Dynamic）
- 为微服务或事件驱动架构编写文档

**触发词**：架构图、C4 图、系统上下文、容器图、组件图、部署图、编写架构文档、可视化架构、"architecture diagram"、"C4 diagram"、"system context"、"container diagram"、"component diagram"、"deployment diagram"、"document architecture"、"visualize architecture"

## 工作流程

本 Skill 按以下系统化流程执行：

1. **明确范围** —— 根据目标受众确定需要哪些 C4 层级
2. **分析代码库** —— 探索系统以识别组件、容器及其交互关系
3. **生成图表** —— 在合适的抽象层级上生成 Mermaid C4 图表
4. **沉淀文档** —— 将图表写入 Markdown 文件并补充必要的背景说明

### C4 图表层级

| 层级 | 图表类型 | 目标受众 | 展示内容 | 何时创建 |
|------|----------|----------|----------|----------|
| 1 | **C4Context** | 所有人 | 系统本身 + 外部参与方 | 始终创建（必选） |
| 2 | **C4Container** | 技术人员 | 应用、数据库、服务 | 始终创建（必选） |
| 3 | **C4Component** | 开发者 | 容器内部组件 | 仅在确有价值时创建 |
| 4 | **C4Deployment** | DevOps | 基础设施与部署节点 | 面向生产系统 |
| - | **C4Dynamic** | 技术人员 | 请求流转链路（带序号） | 面向复杂业务流程 |

**核心原则**：“对大多数软件开发团队而言，上下文图（Context）+ 容器图（Container）已经足够。”只有在确实能带来清晰价值时，才补充组件图或代码级图表。

## 核心特性

- **多抽象层级支持** —— 支持生成 Context、Container、Component、Deployment 和 Dynamic 图表
- **贴合受众的粒度** —— 根据读者角色自动匹配恰当的细节层级
- **内置最佳实践** —— 遵循 C4 模型规范并规避常见反模式
- **微服务友好** —— 针对微服务和事件驱动架构提供专门的建模方式
- **原生 Mermaid 语法** —— 采用广泛支持的 Mermaid 图表格式
- **完备的参考资料** —— 附带语法速查、常见误区和进阶模式文档

## 使用示例

### 示例 1：为简单 Web 应用编写架构文档

**请求**：“为我的健身记录应用创建架构图”

**输出**：生成以下两张图：
- 系统上下文图：展示用户与外部系统
- 容器图：展示 Vue.js SPA、状态管理（Pinia）和 IndexedDB

```mermaid
C4Context
  title System Context - Workout Tracker

  Person(user, "User", "Tracks workouts and exercises")
  System(app, "Workout Tracker", "Vue PWA for tracking strength and CrossFit workouts")
  System_Ext(browser, "Web Browser", "Stores data in IndexedDB")

  Rel(user, app, "Uses")
  Rel(app, browser, "Persists data to", "IndexedDB")
```

### 示例 2：为微服务架构编写文档

**请求**：“为我们的电商微服务创建一张容器图”

**输出**：生成容器图，展示：
- 订单服务及其 PostgreSQL 数据库
- 库存服务及其 MongoDB 数据库
- 用于服务间通信的消息队列

```mermaid
C4Container
  title Microservices - E-commerce Platform

  System_Boundary(platform, "E-commerce Platform") {
    Container(orderApi, "Order Service", "Spring Boot", "Order processing")
    ContainerDb(orderDb, "Order DB", "PostgreSQL", "Order data")
    Container(inventoryApi, "Inventory Service", "Node.js", "Stock management")
    ContainerDb(inventoryDb, "Inventory DB", "MongoDB", "Stock data")
  }
```

### 示例 3：展示请求链路

**请求**：“画出用户登录流程的架构图”

**输出**：生成带步骤编号的动态图：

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
```

### 示例 4：记录生产环境部署架构

**请求**：“为我们的 AWS 基础设施画一张部署图”

**输出**：生成部署图，展示：
- 浏览器部署节点
- 包含 ECS 与 RDS 节点的 AWS 云环境
- 各基础设施之间的连接关系

## 输出位置

架构文档统一写入 `docs/architecture/` 目录，并遵循以下命名约定：

- `c4-context.md` —— 系统上下文图
- `c4-containers.md` —— 容器图
- `c4-components-{feature}.md` —— 按功能模块划分的组件图
- `c4-deployment.md` —— 部署图
- `c4-dynamic-{flow}.md` —— 针对特定流程的动态图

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

## 按受众选择合适粒度

| 受众 | 推荐图表 |
|------|----------|
| 管理层 | 仅系统上下文图（Context） |
| 产品经理 | 上下文图 + 容器图 |
| 架构师 | 上下文图 + 容器图 + 核心组件图 |
| 开发者 | 按需覆盖所有层级 |
| DevOps | 容器图 + 部署图 |

## 参考文档

本 Skill 包含完整的参考文档：

- **c4-syntax.md** —— 完整的 Mermaid C4 语法参考
- **common-mistakes.md** —— 需规避的常见反模式
- **advanced-patterns.md** —— 微服务、事件驱动与部署架构模式

## 延伸资料

- [C4 Model](https://c4model.com/) —— C4 模型官方文档
- [Mermaid C4 Diagrams](https://mermaid.js.org/syntax/c4.html) —— Mermaid C4 语法文档
