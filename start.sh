#!/bin/bash

# 资源管理系统快速启动脚本

echo "🚀 资源管理系统快速启动"
echo "=========================="

# 检查必要的工具
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo "❌ $1 未安装，请先安装 $1"
        exit 1
    fi
}

echo "📋 检查环境依赖..."
check_command "node"
check_command "npm"
check_command "go"
check_command "mysql"

echo "✅ 环境检查通过"

# 启动后端
echo ""
echo "🔧 启动后端服务..."
cd back

# 检查是否存在 .env 文件
if [ ! -f ".env" ]; then
    echo "📝 创建环境配置文件..."
    cp .env.example .env
    echo "⚠️  请编辑 back/.env 文件配置数据库连接信息"
    echo "   默认配置："
    echo "   - 数据库: resource_management"
    echo "   - 用户名: root"
    echo "   - 密码: password"
    echo ""
    read -p "按回车键继续..."
fi

# 安装 Go 依赖
echo "📦 安装 Go 依赖..."
go mod tidy

# 创建上传目录
mkdir -p uploads

# 启动后端服务（后台运行）
echo "🚀 启动后端服务 (端口 8080)..."
go run main.go &
BACKEND_PID=$!

# 等待后端启动
sleep 3

# 启动前端
echo ""
echo "🎨 启动前端服务..."
cd ../front

# 安装 npm 依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装 npm 依赖..."
    npm install
fi

# 启动前端服务
echo "🚀 启动前端服务 (端口 5173)..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "🎉 启动完成！"
echo "=========================="
echo "📱 前端地址: http://localhost:5173"
echo "🔧 后端地址: http://localhost:8080"
echo "📚 API 文档: http://localhost:8080/api/v1"
echo ""
echo "👤 默认账户:"
echo "   管理员: admin / admin123"
echo "   用户: testuser / user123"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待用户中断
trap "echo ''; echo '🛑 正在停止服务...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait