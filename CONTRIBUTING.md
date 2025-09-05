# 贡献指南

感谢您对资源管理系统项目的关注！我们欢迎任何形式的贡献。

## 如何贡献

### 报告问题

如果您发现了 bug 或有功能建议，请：

1. 检查 [Issues](../../issues) 确保问题尚未被报告
2. 创建新的 Issue，包含：
   - 清晰的标题和描述
   - 重现步骤（如果是 bug）
   - 期望的行为
   - 实际的行为
   - 环境信息（操作系统、浏览器、版本等）

### 提交代码

1. **Fork 项目**
   ```bash
   git clone https://github.com/your-username/resource-management-system.git
   cd resource-management-system
   ```

2. **创建功能分支**
   ```bash
   git checkout -b feature/your-feature-name
   # 或者修复分支
   git checkout -b fix/your-fix-name
   ```

3. **进行开发**
   - 遵循现有的代码风格
   - 添加必要的测试
   - 确保所有测试通过
   - 更新相关文档

4. **提交更改**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   # 或者
   git commit -m "fix: fix your bug description"
   ```

5. **推送到分支**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **创建 Pull Request**
   - 提供清晰的 PR 标题和描述
   - 链接相关的 Issues
   - 描述您的更改内容

## 开发环境设置

### 前端开发

```bash
cd front
npm install
npm run dev
```

### 后端开发

```bash
cd back
go mod tidy
make dev-setup
make dev
```

## 代码规范

### 前端 (TypeScript/React)

- 使用 TypeScript 进行类型检查
- 遵循 ESLint 配置
- 使用 Prettier 格式化代码
- 组件使用 PascalCase 命名
- 文件使用 camelCase 命名

### 后端 (Go)

- 遵循 Go 官方代码规范
- 使用 `gofmt` 格式化代码
- 使用 `go vet` 检查代码
- 包名使用小写
- 导出函数使用 PascalCase

## 提交信息规范

使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

- `feat:` 新功能
- `fix:` 修复 bug
- `docs:` 文档更新
- `style:` 代码格式化
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建过程或辅助工具的变动

示例：
```
feat: add user authentication system
fix: resolve file upload issue
docs: update API documentation
```

## 测试

### 前端测试

```bash
cd front
npm run test
```

### 后端测试

```bash
cd back
make test
```

## 文档

- 更新相关的 README 文件
- 添加 API 文档
- 更新用户指南
- 添加代码注释

## 代码审查

所有的 Pull Request 都需要经过代码审查：

- 确保代码质量
- 检查是否遵循项目规范
- 验证功能是否正常工作
- 确保没有引入新的 bug

## 发布流程

1. 更新版本号
2. 更新 CHANGELOG
3. 创建 Release Tag
4. 发布到相应平台

## 社区准则

- 保持友善和专业
- 尊重不同的观点
- 提供建设性的反馈
- 帮助新贡献者

## 获得帮助

如果您需要帮助：

- 查看项目文档
- 搜索现有的 Issues
- 创建新的 Issue 提问
- 联系维护者

感谢您的贡献！🎉