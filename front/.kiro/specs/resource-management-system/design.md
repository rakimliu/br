# 资源管理系统设计文档

## 概述

资源管理系统是一个基于React和TypeScript的现代化Web应用，采用组件化架构设计，提供完整的数字资源管理解决方案。系统支持多种文件类型的上传、标签化管理、内容创作和智能搜索功能。

## 架构设计

### 系统架构图

```mermaid
graph TB
    A[用户界面层] --> B[业务逻辑层]
    B --> C[数据访问层]
    C --> D[存储层]
    
    A1[仪表盘] --> A
    A2[媒体库] --> A
    A3[标签管理] --> A
    A4[内容编辑器] --> A
    A5[搜索筛选] --> A
    
    B1[资源管理服务] --> B
    B2[标签管理服务] --> B
    B3[文章管理服务] --> B
    B4[搜索服务] --> B
    
    C1[资源数据访问] --> C
    C2[标签数据访问] --> C
    C3[文章数据访问] --> C
    
    D1[文件存储] --> D
    D2[元数据存储] --> D
    D3[索引存储] --> D
```

### 技术栈

- **前端框架**: React 19.1.1 + TypeScript
- **UI组件库**: Ant Design 5.27.1
- **路由管理**: React Router DOM 7.8.2
- **HTTP客户端**: Axios 1.11.0
- **构建工具**: Vite 7.1.2
- **状态管理**: React Hooks + Context API
- **文件处理**: File API + FormData
- **搜索功能**: 前端过滤 + 后端索引

## 组件设计

### 1. 媒体库管理组件

#### ResourceLibrary 组件
```typescript
interface Resource {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio' | 'document';
  size: number;
  url: string;
  thumbnailUrl?: string;
  uploadDate: Date;
  tags: Tag[];
  description?: string;
  metadata: ResourceMetadata;
}

interface ResourceMetadata {
  duration?: number; // 音视频时长
  dimensions?: { width: number; height: number }; // 图片尺寸
  pages?: number; // 文档页数
  format: string; // 文件格式
}
```

**主要功能:**
- 文件拖拽上传
- 批量上传处理
- 缩略图生成
- 文件预览
- 资源删除和重命名

#### FileUploader 组件
- 支持多文件选择和拖拽
- 实时上传进度显示
- 文件类型验证
- 大小限制检查
- 错误处理和重试机制

### 2. 标签管理组件

#### TagManager 组件
```typescript
interface Tag {
  id: string;
  name: string;
  color: string;
  description?: string;
  createdDate: Date;
  resourceCount: number;
}
```

**主要功能:**
- 标签CRUD操作
- 颜色选择器
- 标签使用统计
- 批量标签操作

#### TagSelector 组件
- 多选标签界面
- 搜索标签功能
- 新标签快速创建
- 标签预览和编辑

### 3. 内容编辑器组件

#### ContentEditor 组件
```typescript
interface Article {
  id: string;
  title: string;
  content: string;
  resources: ResourceReference[];
  tags: Tag[];
  createdDate: Date;
  updatedDate: Date;
  status: 'draft' | 'published';
}

interface ResourceReference {
  resourceId: string;
  position: number;
  displayType: 'inline' | 'block' | 'link';
}
```

**主要功能:**
- 富文本编辑器
- 资源选择器集成
- 实时预览
- 自动保存
- HTML导出

#### ResourcePicker 组件
- 媒体库浏览界面
- 标签筛选功能
- 搜索和排序
- 预览和选择

### 4. 搜索和筛选组件

#### SearchFilter 组件
```typescript
interface SearchCriteria {
  keyword?: string;
  fileTypes: string[];
  tags: string[];
  dateRange?: { start: Date; end: Date };
  sizeRange?: { min: number; max: number };
  sortBy: 'name' | 'date' | 'size' | 'relevance';
  sortOrder: 'asc' | 'desc';
}
```

**主要功能:**
- 全文搜索
- 高级筛选器
- 搜索历史
- 保存搜索条件

### 5. 仪表盘组件

#### Dashboard 组件
```typescript
interface DashboardStats {
  totalResources: number;
  totalSize: number;
  resourcesByType: Record<string, number>;
  recentUploads: Resource[];
  popularTags: Tag[];
  storageUsage: {
    used: number;
    total: number;
    trend: number[];
  };
}
```

**主要功能:**
- 统计图表展示
- 快捷操作入口
- 最近活动显示
- 系统状态监控

## 数据模型设计

### 核心实体关系

```mermaid
erDiagram
    Resource ||--o{ ResourceTag : has
    Tag ||--o{ ResourceTag : tagged
    Resource ||--o{ ResourceReference : referenced
    Article ||--o{ ResourceReference : contains
    Article ||--o{ ArticleTag : has
    Tag ||--o{ ArticleTag : tagged
    
    Resource {
        string id PK
        string name
        string type
        number size
        string url
        string thumbnailUrl
        datetime uploadDate
        string description
        json metadata
    }
    
    Tag {
        string id PK
        string name
        string color
        string description
        datetime createdDate
    }
    
    Article {
        string id PK
        string title
        text content
        datetime createdDate
        datetime updatedDate
        string status
    }
    
    ResourceTag {
        string resourceId FK
        string tagId FK
    }
    
    ArticleTag {
        string articleId FK
        string tagId FK
    }
    
    ResourceReference {
        string id PK
        string articleId FK
        string resourceId FK
        number position
        string displayType
    }
```

## 接口设计

### REST API 端点

#### 资源管理 API
```
GET    /api/resources              # 获取资源列表
POST   /api/resources              # 上传新资源
GET    /api/resources/:id          # 获取资源详情
PUT    /api/resources/:id          # 更新资源信息
DELETE /api/resources/:id          # 删除资源
GET    /api/resources/:id/download # 下载资源
```

#### 标签管理 API
```
GET    /api/tags                   # 获取标签列表
POST   /api/tags                   # 创建新标签
PUT    /api/tags/:id               # 更新标签
DELETE /api/tags/:id               # 删除标签
POST   /api/resources/:id/tags     # 为资源添加标签
DELETE /api/resources/:id/tags/:tagId # 移除资源标签
```

#### 文章管理 API
```
GET    /api/articles               # 获取文章列表
POST   /api/articles               # 创建新文章
GET    /api/articles/:id           # 获取文章详情
PUT    /api/articles/:id           # 更新文章
DELETE /api/articles/:id           # 删除文章
POST   /api/articles/:id/publish   # 发布文章
```

#### 搜索 API
```
GET    /api/search/resources       # 搜索资源
GET    /api/search/articles        # 搜索文章
GET    /api/search/suggestions     # 获取搜索建议
```

## 用户界面设计

### 布局结构
- **侧边导航栏**: 主要功能模块导航
- **顶部工具栏**: 搜索、用户信息、快捷操作
- **主内容区**: 各功能模块的主要界面
- **右侧面板**: 详情信息、属性编辑（可选）

### 页面路由设计
```
/                           # 重定向到仪表盘
/dashboard                  # 仪表盘
/resources                  # 媒体库
/resources/:id              # 资源详情
/tags                       # 标签管理
/editor                     # 内容编辑器
/editor/:id                 # 编辑特定文章
/articles                   # 文章列表
/articles/:id               # 文章详情
/search                     # 搜索结果页
```

### 响应式设计
- **桌面端**: 完整功能界面，多列布局
- **平板端**: 适配中等屏幕，部分功能合并
- **移动端**: 简化界面，单列布局，触摸优化

## 性能优化策略

### 前端优化
1. **懒加载**: 大文件和图片懒加载
2. **虚拟滚动**: 大列表性能优化
3. **缓存策略**: 资源元数据本地缓存
4. **代码分割**: 按路由分割代码包
5. **图片优化**: 缩略图生成和WebP格式支持

### 文件处理优化
1. **分片上传**: 大文件分片上传
2. **断点续传**: 上传失败自动重试
3. **压缩处理**: 图片自动压缩
4. **格式转换**: 音视频格式标准化
5. **CDN集成**: 静态资源CDN分发

## 安全考虑

### 文件安全
1. **文件类型验证**: 严格的MIME类型检查
2. **文件大小限制**: 防止恶意大文件上传
3. **病毒扫描**: 上传文件安全检查
4. **访问控制**: 基于用户权限的资源访问

### 数据安全
1. **输入验证**: 所有用户输入严格验证
2. **XSS防护**: 内容编辑器XSS过滤
3. **CSRF保护**: 跨站请求伪造防护
4. **数据加密**: 敏感数据传输加密

## 错误处理策略

### 用户友好的错误提示
1. **上传失败**: 详细的失败原因和解决建议
2. **网络错误**: 自动重试和离线提示
3. **权限错误**: 清晰的权限说明
4. **数据验证**: 实时验证和错误高亮

### 系统容错机制
1. **优雅降级**: 功能不可用时的备选方案
2. **错误边界**: React错误边界捕获
3. **日志记录**: 详细的错误日志
4. **监控告警**: 系统异常监控

## 测试策略

### 单元测试
- 组件功能测试
- 工具函数测试
- 数据处理逻辑测试

### 集成测试
- API接口测试
- 文件上传流程测试
- 用户交互流程测试

### 端到端测试
- 完整业务流程测试
- 跨浏览器兼容性测试
- 性能基准测试