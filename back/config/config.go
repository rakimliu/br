package config

import (
	"os"
	"strconv"
)

type Config struct {
	// 数据库配置
	DBHost     string
	DBPort     string
	DBUser     string
	DBPassword string
	DBName     string

	// JWT配置
	JWTSecret      string
	JWTExpireHours int

	// 服务器配置
	ServerPort string
	ServerMode string

	// 文件上传配置
	UploadPath  string
	MaxFileSize int64

	// CORS配置
	CORSOrigins string
}

func Load() *Config {
	jwtExpireHours, _ := strconv.Atoi(getEnv("JWT_EXPIRE_HOURS", "24"))
	maxFileSize, _ := strconv.ParseInt(getEnv("MAX_FILE_SIZE", "10485760"), 10, 64)

	return &Config{
		DBHost:         getEnv("DB_HOST", "localhost"),
		DBPort:         getEnv("DB_PORT", "3306"),
		DBUser:         getEnv("DB_USER", "root"),
		DBPassword:     getEnv("DB_PASSWORD", "password"),
		DBName:         getEnv("DB_NAME", "resource_management"),
		JWTSecret:      getEnv("JWT_SECRET", "your-secret-key"),
		JWTExpireHours: jwtExpireHours,
		ServerPort:     getEnv("SERVER_PORT", "8080"),
		ServerMode:     getEnv("SERVER_MODE", "debug"),
		UploadPath:     getEnv("UPLOAD_PATH", "./uploads"),
		MaxFileSize:    maxFileSize,
		CORSOrigins:    getEnv("CORS_ORIGINS", "http://localhost:5173"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}