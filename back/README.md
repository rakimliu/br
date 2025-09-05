# 资源管理系统后端

基于 Golang + Gin + GORM + MySQL + JWT 的资源管理系统后端服务。

## 技术栈

- **Golang 1.21+**: 后端开发语言
- **Gin**: 高性能 Web 框架
- **GORM**: ORM 框架，支持自动迁移
- **MySQL 8.0+**: 关系型数据库
- **JWT**: 身份认证和授权
- **bcrypt**: 密码加密

## 项目结构

```
back/
├── config/          # 配置管理
├── controllers/     # 控制器层
│   ├── auth.go      # 用户认证
│   ├── tag.go       # 标签管理
│   ├── resource.go  # 资源管理
│   ├── article.go   # 文章管理
│   ├── search.go    # 搜索功能
│   └── dashboard.go # 仪表板统计
├── database/        # 数据库连接和迁移
│   ├── database.go  # 数据库初始化
│   └── seeder.go    # 种子数据
├── middleware/      # 中间件
│   ├── auth.go      # 认证中间件
│   └── cors.go      # CORS 中间件
├── models/          # 数据模型
│   ├── user.go      # 用户模型
│   ├── tag.go       # 标签模型
│   ├── resource.go  # 资源模型
│   └── article.go   # 文章模型
├── routes/          # 路由配置
├── utils/           # 工具函数
│   ├── jwt.go       # JWT 工具
│   ├── password.go  # 密码工具
│   ├── response.go  # 响应工具
│   ├── file.go      # 文件工具
│   └── validator.go # 验证工具
├── uploads/         # 文件上传目录
├── .env.example     # 环境变量示例
├── .air.toml        # 热重载配置
├── Dockerfile       # Docker 配置
├── docker-compose.yml # Docker Compose 配置
├── Makefile         # 构建脚本
├── go.mod           # Go 模块文件
├── main.go          # 程序入口
└── README.md        # 项目说明
```

## 功能特性

### ✅ 已实现功能

1. **用户认证系统**
   - 用户注册/登录
   - JWT token 生成和验证
   - 密码加密存储
   - 用户信息管理

2. **标签管理系统**
   - 标签 CRUD 操作
   - 标签搜索功能
   - 资源数量统计
   - 支持 code 字段用于后期判断

3. **资源管理系统**
   - 文件上传功能
   - 资源 CRUD 操作
   - 多种文件类型支持 (图片、视频、音频、文档)
   - 文件类型自动识别
   - 资源搜索和筛选
   - 分页支持

4. **文章管理系统**
   - 文章 CRUD 操作
   - 文章状态管理 (草稿、已发布、已归档)
   - 文章搜索功能
   - 浏览量统计
   - 发布时间管理

5. **搜索功能**
   - 全局搜索
   - 分类搜索 (资源、文章、标签)
   - 关键词搜索
   - 分页支持

6. **仪表板统计**
   - 总体统计数据
   - 用户个人统计
   - 资源类型统计
   - 文章状态统计
   - 热门标签统计
   - 最近活动记录

7. **权限管理**
   - 基于角色的访问控制
   - 资源和文章的所有权验证
   - 管理员权限

8. **基础架构**
   - 配置管理 (环境变量)
   - 数据库连接和自动迁移
   - CORS 跨域处理
   - 统一响应格式
   - 错误处理和验证
   - 种子数据初始化

## 快速开始

### 方式一：直接运行

#### 1. 环境准备
- Go 1.21+
- MySQL 8.0+

#### 2. 安装依赖
```bash
cd back
make deps
# 或者
go mod tidy
```

#### 3. 配置环境变量
```bash
make dev-setup
# 或者
cp .env.example .env
mkdir -p uploads
```

编辑 `.env` 文件，配置数据库连接等信息。

#### 4. 创建数据库
```sql
CREATE DATABASE resource_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 5. 运行服务
```bash
make run
# 或者
go run main.go
```

#### 6. 开发模式 (热重载)
```bash
# 安装 air
go install github.com/cosmtrek/air@latest

# 运行热重载
make dev
```

### 方式二：Docker 运行

```bash
# 启动所有服务 (包括 MySQL)
docker-compose up -d

# 查看日志
docker-compose logs -f backend

# 停止服务
docker-compose down
```

## API 文档

### 认证相关

#### 用户注册
- **POST** `/api/v1/auth/register`
```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

#### 用户登录
- **POST** `/api/v1/auth/login`
```json
{
  "username": "testuser",
  "password": "password123"
}
```

#### 获取用户信息
- **GET** `/api/v1/profile`
- **Headers**: `Authorization: Bearer <token>`

### 标签管理

#### 获取标签列表
- **GET** `/api/v1/tags?keyword=搜索关键词`

#### 创建标签
- **POST** `/api/v1/tags`
```json
{
  "code": "tech",
  "name": "技术",
  "color": "#1890ff",
  "description": "技术相关内容"
}
```

#### 更新标签
- **PUT** `/api/v1/tags/:id`

#### 删除标签
- **DELETE** `/api/v1/tags/:id`

### 资源管理

#### 获取资源列表
- **GET** `/api/v1/resources?page=1&page_size=20&type=image&tag_id=1&keyword=搜索`

#### 文件上传
- **POST** `/api/v1/resources/upload`
- **Content-Type**: `multipart/form-data`
- **Form Data**:
  - `file`: 文件
  - `title`: 标题
  - `description`: 描述
  - `tag_ids`: 标签ID (逗号分隔)

#### 更新资源
- **PUT** `/api/v1/resources/:id`

#### 删除资源
- **DELETE** `/api/v1/resources/:id`

### 文章管理

#### 获取文章列表
- **GET** `/api/v1/articles?page=1&page_size=20&status=published&author_id=1`

#### 创建文章
- **POST** `/api/v1/articles`
```json
{
  "title": "文章标题",
  "content": "文章内容",
  "summary": "文章摘要",
  "status": "draft",
  "tag_ids": [1, 2, 3]
}
```

#### 发布文章
- **POST** `/api/v1/articles/:id/publish`

#### 归档文章
- **POST** `/api/v1/articles/:id/archive`

### 搜索功能

#### 全局搜索
- **GET** `/api/v1/search?keyword=关键词&type=all&page=1&page_size=20`

#### 搜索资源
- **GET** `/api/v1/search/resources?keyword=关键词`

#### 搜索文章
- **GET** `/api/v1/search/articles?keyword=关键词`

### 仪表板统计

#### 获取统计数据
- **GET** `/api/v1/dashboard/stats`

#### 获取用户统计
- **GET** `/api/v1/dashboard/user-stats`

## 默认账户

系统会自动创建以下默认账户：

- **管理员账户**
  - 用户名: `admin`
  - 密码: `admin123`
  - 邮箱: `admin@example.com`

- **普通用户账户**
  - 用户名: `testuser`
  - 密码: `user123`
  - 邮箱: `user@example.com`

## 开发工具

### Makefile 命令

```bash
make help          # 查看所有可用命令
make build         # 构建应用
make run           # 运行应用
make dev           # 开发模式 (热重载)
make test          # 运行测试
make fmt           # 格式化代码
make deps          # 下载依赖
make dev-setup     # 开发环境设置
```

### 文件结构说明

- `controllers/`: 业务逻辑控制器
- `models/`: 数据模型定义
- `middleware/`: 中间件 (认证、CORS等)
- `utils/`: 工具函数 (JWT、密码、文件处理等)
- `database/`: 数据库相关 (连接、迁移、种子数据)
- `config/`: 配置管理
- `routes/`: 路由定义

## 部署说明

### 生产环境配置

1. 修改 `.env` 文件中的配置
2. 设置 `SERVER_MODE=release`
3. 使用强密码和安全的 JWT 密钥
4. 配置 HTTPS
5. 设置适当的 CORS 源

### Docker 部署

```bash
# 构建镜像
docker build -t resource-management-backend .

# 运行容器
docker run -d -p 8080:8080 --name backend resource-management-backend
```

## 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 许可证

MIT License