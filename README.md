# 资源管理系统

一个现代化的全栈资源管理系统，支持文件上传、文章管理、标签分类等功能。

## 项目概述

这是一个前后端分离的资源管理系统，旨在帮助用户高效地管理各种数字资源和文章内容。

### 技术栈

**前端 (front/)**
- React 18 + TypeScript
- Vite (构建工具)
- Ant Design (UI 组件库)
- React Router (路由管理)
- Axios (HTTP 客户端)

**后端 (back/)**
- Golang 1.21+
- Gin (Web 框架)
- GORM (ORM 框架)
- MySQL 8.0+ (数据库)
- JWT (身份认证)

## 功能特性

### 🔐 用户认证
- 用户注册/登录
- JWT 身份验证
- 角色权限管理

### 🏷️ 标签管理
- 标签创建、编辑、删除
- 标签搜索和筛选
- 颜色标识和分类

### 📁 资源管理
- 多种文件类型支持 (图片、视频、音频、文档)
- 文件上传和预览
- 资源搜索和筛选
- 标签关联

### 📝 文章管理
- 富文本编辑器
- 文章状态管理 (草稿、已发布、已归档)
- 文章搜索和分类
- 浏览量统计

### 🔍 搜索功能
- 全局搜索
- 分类搜索
- 关键词高亮

### 📊 数据统计
- 仪表板概览
- 使用统计
- 活动记录

## 项目结构

```
resource-management-system/
├── front/                    # 前端项目
│   ├── src/
│   │   ├── components/       # React 组件
│   │   ├── pages/           # 页面组件
│   │   ├── contexts/        # 状态管理
│   │   ├── types/           # TypeScript 类型
│   │   ├── api/             # API 接口
│   │   └── utils/           # 工具函数
│   ├── package.json
│   └── ...
├── back/                     # 后端项目
│   ├── controllers/         # 控制器
│   ├── models/              # 数据模型
│   ├── middleware/          # 中间件
│   ├── database/            # 数据库
│   ├── utils/               # 工具函数
│   ├── go.mod
│   └── ...
└── README.md                # 项目说明
```

## 快速开始

### 环境要求

- Node.js 18+
- Go 1.21+
- MySQL 8.0+

### 1. 克隆项目

```bash
git clone <repository-url>
cd resource-management-system
```

### 2. 启动后端

```bash
cd back

# 安装依赖
go mod tidy

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，配置数据库连接

# 创建数据库
mysql -u root -p -e "CREATE DATABASE resource_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 启动服务
go run main.go
```

后端服务将在 `http://localhost:8080` 启动。

### 3. 启动前端

```bash
cd front

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端应用将在 `http://localhost:5173` 启动。

### 4. 访问应用

打开浏览器访问 `http://localhost:5173`

**默认账户:**
- 管理员: `admin` / `admin123`
- 普通用户: `testuser` / `user123`

## Docker 部署

### 使用 Docker Compose

```bash
# 启动所有服务
docker-compose -f back/docker-compose.yml up -d

# 查看日志
docker-compose -f back/docker-compose.yml logs -f

# 停止服务
docker-compose -f back/docker-compose.yml down
```

## API 文档

后端提供 RESTful API，主要端点包括：

- `POST /api/v1/auth/login` - 用户登录
- `GET /api/v1/tags` - 获取标签列表
- `POST /api/v1/resources/upload` - 文件上传
- `GET /api/v1/articles` - 获取文章列表
- `GET /api/v1/search` - 全局搜索

详细 API 文档请参考 [后端 README](back/README.md)。

## 开发指南

### 前端开发

```bash
cd front
npm run dev      # 开发模式
npm run build    # 构建生产版本
npm run preview  # 预览生产版本
```

### 后端开发

```bash
cd back
make dev         # 开发模式 (热重载)
make build       # 构建
make test        # 运行测试
```

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License

## 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 Issue
- 发送邮件
- 创建 Pull Request