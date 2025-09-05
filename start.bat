@echo off
chcp 65001 >nul

echo 🚀 资源管理系统快速启动
echo ==========================

REM 检查必要的工具
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js 未安装，请先安装 Node.js
    pause
    exit /b 1
)

where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ npm 未安装，请先安装 npm
    pause
    exit /b 1
)

where go >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Go 未安装，请先安装 Go
    pause
    exit /b 1
)

echo ✅ 环境检查通过

REM 启动后端
echo.
echo 🔧 启动后端服务...
cd back

REM 检查是否存在 .env 文件
if not exist ".env" (
    echo 📝 创建环境配置文件...
    copy .env.example .env >nul
    echo ⚠️  请编辑 back\.env 文件配置数据库连接信息
    echo    默认配置：
    echo    - 数据库: resource_management
    echo    - 用户名: root
    echo    - 密码: password
    echo.
    pause
)

REM 安装 Go 依赖
echo 📦 安装 Go 依赖...
go mod tidy

REM 创建上传目录
if not exist "uploads" mkdir uploads

REM 启动后端服务
echo 🚀 启动后端服务 (端口 8080)...
start "Backend Server" cmd /c "go run main.go"

REM 等待后端启动
timeout /t 3 /nobreak >nul

REM 启动前端
echo.
echo 🎨 启动前端服务...
cd ..\front

REM 安装 npm 依赖
if not exist "node_modules" (
    echo 📦 安装 npm 依赖...
    npm install
)

REM 启动前端服务
echo 🚀 启动前端服务 (端口 5173)...
start "Frontend Server" cmd /c "npm run dev"

echo.
echo 🎉 启动完成！
echo ==========================
echo 📱 前端地址: http://localhost:5173
echo 🔧 后端地址: http://localhost:8080
echo 📚 API 文档: http://localhost:8080/api/v1
echo.
echo 👤 默认账户:
echo    管理员: admin / admin123
echo    用户: testuser / user123
echo.
echo 按任意键退出...
pause >nul