package utils

import (
	"fmt"
	"io"
	"mime/multipart"
	"os"
	"path/filepath"
	"resource-management-backend/models"
	"strings"
	"time"
)

// GetResourceType 根据MIME类型确定资源类型
func GetResourceType(mimeType string) models.ResourceType {
	switch {
	case strings.HasPrefix(mimeType, "image/"):
		return models.ResourceTypeImage
	case strings.HasPrefix(mimeType, "video/"):
		return models.ResourceTypeVideo
	case strings.HasPrefix(mimeType, "audio/"):
		return models.ResourceTypeAudio
	case strings.Contains(mimeType, "pdf") || 
		 strings.Contains(mimeType, "document") || 
		 strings.Contains(mimeType, "text") ||
		 strings.Contains(mimeType, "msword") ||
		 strings.Contains(mimeType, "spreadsheet"):
		return models.ResourceTypeDocument
	default:
		return models.ResourceTypeOther
	}
}

// SaveUploadedFile 保存上传的文件
func SaveUploadedFile(file *multipart.FileHeader, uploadPath string) (string, error) {
	// 创建上传目录
	if err := os.MkdirAll(uploadPath, 0755); err != nil {
		return "", fmt.Errorf("failed to create upload directory: %w", err)
	}

	// 生成唯一文件名
	ext := filepath.Ext(file.Filename)
	filename := fmt.Sprintf("%d_%s%s", time.Now().Unix(), generateRandomString(8), ext)
	filePath := filepath.Join(uploadPath, filename)

	// 打开上传的文件
	src, err := file.Open()
	if err != nil {
		return "", fmt.Errorf("failed to open uploaded file: %w", err)
	}
	defer src.Close()

	// 创建目标文件
	dst, err := os.Create(filePath)
	if err != nil {
		return "", fmt.Errorf("failed to create destination file: %w", err)
	}
	defer dst.Close()

	// 复制文件内容
	if _, err := io.Copy(dst, src); err != nil {
		return "", fmt.Errorf("failed to copy file: %w", err)
	}

	return filePath, nil
}

// DeleteFile 删除文件
func DeleteFile(filePath string) error {
	if _, err := os.Stat(filePath); os.IsNotExist(err) {
		return nil // 文件不存在，认为删除成功
	}
	return os.Remove(filePath)
}

// generateRandomString 生成随机字符串
func generateRandomString(length int) string {
	const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	b := make([]byte, length)
	for i := range b {
		b[i] = charset[time.Now().UnixNano()%int64(len(charset))]
	}
	return string(b)
}