package utils

import (
	"regexp"
	"strings"

	"github.com/go-playground/validator/v10"
)

// CustomValidator 自定义验证器
type CustomValidator struct {
	validator *validator.Validate
}

// NewCustomValidator 创建自定义验证器
func NewCustomValidator() *CustomValidator {
	v := validator.New()
	
	// 注册自定义验证规则
	v.RegisterValidation("username", validateUsername)
	v.RegisterValidation("tag_code", validateTagCode)
	v.RegisterValidation("color", validateColor)
	
	return &CustomValidator{validator: v}
}

// Validate 验证结构体
func (cv *CustomValidator) Validate(i interface{}) error {
	return cv.validator.Struct(i)
}

// validateUsername 验证用户名格式
func validateUsername(fl validator.FieldLevel) bool {
	username := fl.Field().String()
	
	// 用户名只能包含字母、数字、下划线，长度3-50
	matched, _ := regexp.MatchString(`^[a-zA-Z0-9_]{3,50}$`, username)
	return matched
}

// validateTagCode 验证标签代码格式
func validateTagCode(fl validator.FieldLevel) bool {
	code := fl.Field().String()
	
	// 标签代码只能包含字母、数字、连字符，长度2-20
	matched, _ := regexp.MatchString(`^[a-zA-Z0-9-]{2,20}$`, code)
	return matched
}

// validateColor 验证颜色格式
func validateColor(fl validator.FieldLevel) bool {
	color := fl.Field().String()
	
	// 支持十六进制颜色格式
	matched, _ := regexp.MatchString(`^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$`, color)
	return matched
}

// SanitizeString 清理字符串
func SanitizeString(s string) string {
	// 去除首尾空格
	s = strings.TrimSpace(s)
	
	// 替换多个连续空格为单个空格
	re := regexp.MustCompile(`\s+`)
	s = re.ReplaceAllString(s, " ")
	
	return s
}

// ValidateFileType 验证文件类型
func ValidateFileType(mimeType string, allowedTypes []string) bool {
	for _, allowed := range allowedTypes {
		if strings.HasPrefix(mimeType, allowed) {
			return true
		}
	}
	return false
}

// GetAllowedImageTypes 获取允许的图片类型
func GetAllowedImageTypes() []string {
	return []string{"image/jpeg", "image/png", "image/gif", "image/webp"}
}

// GetAllowedVideoTypes 获取允许的视频类型
func GetAllowedVideoTypes() []string {
	return []string{"video/mp4", "video/avi", "video/mov", "video/wmv"}
}

// GetAllowedAudioTypes 获取允许的音频类型
func GetAllowedAudioTypes() []string {
	return []string{"audio/mp3", "audio/wav", "audio/ogg", "audio/m4a"}
}

// GetAllowedDocumentTypes 获取允许的文档类型
func GetAllowedDocumentTypes() []string {
	return []string{
		"application/pdf",
		"application/msword",
		"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		"application/vnd.ms-excel",
		"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
		"text/plain",
		"text/csv",
	}
}