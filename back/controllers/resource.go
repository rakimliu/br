package controllers

import (
	"fmt"
	"math"
	"net/http"
	"path/filepath"
	"resource-management-backend/config"
	"resource-management-backend/models"
	"resource-management-backend/utils"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"gorm.io/gorm"
)

type ResourceController struct {
	db        *gorm.DB
	config    *config.Config
	validator *validator.Validate
}

func NewResourceController(db *gorm.DB, config *config.Config) *ResourceController {
	return &ResourceController{
		db:        db,
		config:    config,
		validator: validator.New(),
	}
}

// GetResources 获取资源列表
func (rc *ResourceController) GetResources(c *gin.Context) {
	var query models.ResourceQuery
	if err := c.ShouldBindQuery(&query); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid query parameters")
		return
	}

	// 设置默认值
	if query.Page <= 0 {
		query.Page = 1
	}
	if query.PageSize <= 0 {
		query.PageSize = 20
	}
	if query.SortBy == "" {
		query.SortBy = "created_at"
	}
	if query.Order == "" {
		query.Order = "desc"
	}

	// 构建查询
	db := rc.db.Model(&models.Resource{}).Preload("Creator").Preload("Tags")

	// 类型筛选
	if query.Type != "" {
		db = db.Where("type = ?", query.Type)
	}

	// 标签筛选
	if query.TagID > 0 {
		db = db.Joins("JOIN resource_tags ON resources.id = resource_tags.resource_id").
			Where("resource_tags.tag_id = ?", query.TagID)
	}

	// 关键词搜索
	if query.Keyword != "" {
		keyword := "%" + query.Keyword + "%"
		db = db.Where("title LIKE ? OR description LIKE ? OR file_name LIKE ?", keyword, keyword, keyword)
	}

	// 计算总数
	var total int64
	db.Count(&total)

	// 分页和排序
	offset := (query.Page - 1) * query.PageSize
	orderBy := fmt.Sprintf("%s %s", query.SortBy, query.Order)
	
	var resources []models.Resource
	if err := db.Order(orderBy).Offset(offset).Limit(query.PageSize).Find(&resources).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch resources")
		return
	}

	// 生成文件URL
	for i := range resources {
		resources[i].URL = rc.generateFileURL(c, resources[i].FilePath)
		if utils.GetResourceType(resources[i].MimeType) == models.ResourceTypeImage {
			resources[i].ThumbnailURL = resources[i].URL // 简化处理，实际可生成缩略图
		}
	}

	// 计算分页信息
	totalPage := int(math.Ceil(float64(total) / float64(query.PageSize)))
	meta := utils.PaginationMeta{
		Page:      query.Page,
		PageSize:  query.PageSize,
		Total:     total,
		TotalPage: totalPage,
	}

	utils.PaginatedSuccessResponse(c, resources, meta)
}

// GetResource 获取单个资源
func (rc *ResourceController) GetResource(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid resource ID")
		return
	}

	var resource models.Resource
	if err := rc.db.Preload("Creator").Preload("Tags").First(&resource, uint(id)).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			utils.ErrorResponse(c, http.StatusNotFound, "Resource not found")
		} else {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch resource")
		}
		return
	}

	// 生成文件URL
	resource.URL = rc.generateFileURL(c, resource.FilePath)
	if utils.GetResourceType(resource.MimeType) == models.ResourceTypeImage {
		resource.ThumbnailURL = resource.URL
	}

	utils.SuccessResponse(c, resource)
}

// UploadFile 文件上传
func (rc *ResourceController) UploadFile(c *gin.Context) {
	// 获取当前用户
	userID, _ := c.Get("user_id")

	// 获取上传的文件
	file, err := c.FormFile("file")
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "No file uploaded")
		return
	}

	// 检查文件大小
	if file.Size > rc.config.MaxFileSize {
		utils.ErrorResponse(c, http.StatusBadRequest, "File size exceeds limit")
		return
	}

	// 保存文件
	filePath, err := utils.SaveUploadedFile(file, rc.config.UploadPath)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to save file")
		return
	}

	// 获取请求参数
	var req models.CreateResourceRequest
	req.Title = c.PostForm("title")
	req.Description = c.PostForm("description")
	
	// 处理标签ID
	if tagIDsStr := c.PostForm("tag_ids"); tagIDsStr != "" {
		tagIDStrs := strings.Split(tagIDsStr, ",")
		for _, idStr := range tagIDStrs {
			if id, err := strconv.ParseUint(strings.TrimSpace(idStr), 10, 32); err == nil {
				req.TagIDs = append(req.TagIDs, uint(id))
			}
		}
	}

	// 如果没有提供标题，使用文件名
	if req.Title == "" {
		req.Title = file.Filename
	}

	// 验证请求
	if err := rc.validator.Struct(&req); err != nil {
		utils.DeleteFile(filePath) // 删除已上传的文件
		utils.ValidationErrorResponse(c, err)
		return
	}

	// 确定文件类型
	resourceType := utils.GetResourceType(file.Header.Get("Content-Type"))

	// 创建资源记录
	resource := models.Resource{
		Title:       req.Title,
		Description: req.Description,
		Type:        resourceType,
		FileName:    file.Filename,
		FilePath:    filePath,
		FileSize:    file.Size,
		MimeType:    file.Header.Get("Content-Type"),
		CreatedBy:   userID.(uint),
	}

	// 开始事务
	tx := rc.db.Begin()

	// 创建资源
	if err := tx.Create(&resource).Error; err != nil {
		tx.Rollback()
		utils.DeleteFile(filePath)
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to create resource")
		return
	}

	// 关联标签
	if len(req.TagIDs) > 0 {
		var tags []models.Tag
		if err := tx.Where("id IN ?", req.TagIDs).Find(&tags).Error; err == nil {
			tx.Model(&resource).Association("Tags").Append(tags)
		}
	}

	tx.Commit()

	// 加载关联数据
	rc.db.Preload("Creator").Preload("Tags").First(&resource, resource.ID)

	// 生成文件URL
	resource.URL = rc.generateFileURL(c, resource.FilePath)
	if resourceType == models.ResourceTypeImage {
		resource.ThumbnailURL = resource.URL
	}

	utils.SuccessResponse(c, resource)
}

// UpdateResource 更新资源
func (rc *ResourceController) UpdateResource(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid resource ID")
		return
	}

	var req models.UpdateResourceRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid request format")
		return
	}

	if err := rc.validator.Struct(&req); err != nil {
		utils.ValidationErrorResponse(c, err)
		return
	}

	// 获取当前用户
	userID, _ := c.Get("user_id")
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var resource models.Resource
	if err := rc.db.First(&resource, uint(id)).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			utils.ErrorResponse(c, http.StatusNotFound, "Resource not found")
		} else {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch resource")
		}
		return
	}

	// 检查权限（只有创建者或管理员可以修改）
	if resource.CreatedBy != userID.(uint) && currentUser.Role != "admin" {
		utils.ErrorResponse(c, http.StatusForbidden, "Permission denied")
		return
	}

	// 开始事务
	tx := rc.db.Begin()

	// 更新资源信息
	resource.Title = req.Title
	resource.Description = req.Description

	if err := tx.Save(&resource).Error; err != nil {
		tx.Rollback()
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to update resource")
		return
	}

	// 更新标签关联
	tx.Model(&resource).Association("Tags").Clear()
	if len(req.TagIDs) > 0 {
		var tags []models.Tag
		if err := tx.Where("id IN ?", req.TagIDs).Find(&tags).Error; err == nil {
			tx.Model(&resource).Association("Tags").Append(tags)
		}
	}

	tx.Commit()

	// 加载关联数据
	rc.db.Preload("Creator").Preload("Tags").First(&resource, resource.ID)

	// 生成文件URL
	resource.URL = rc.generateFileURL(c, resource.FilePath)
	if utils.GetResourceType(resource.MimeType) == models.ResourceTypeImage {
		resource.ThumbnailURL = resource.URL
	}

	utils.SuccessResponse(c, resource)
}

// DeleteResource 删除资源
func (rc *ResourceController) DeleteResource(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid resource ID")
		return
	}

	// 获取当前用户
	userID, _ := c.Get("user_id")
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var resource models.Resource
	if err := rc.db.First(&resource, uint(id)).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			utils.ErrorResponse(c, http.StatusNotFound, "Resource not found")
		} else {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch resource")
		}
		return
	}

	// 检查权限（只有创建者或管理员可以删除）
	if resource.CreatedBy != userID.(uint) && currentUser.Role != "admin" {
		utils.ErrorResponse(c, http.StatusForbidden, "Permission denied")
		return
	}

	// 开始事务
	tx := rc.db.Begin()

	// 删除标签关联
	tx.Model(&resource).Association("Tags").Clear()

	// 删除资源记录
	if err := tx.Delete(&resource).Error; err != nil {
		tx.Rollback()
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to delete resource")
		return
	}

	tx.Commit()

	// 删除文件
	utils.DeleteFile(resource.FilePath)

	utils.SuccessResponse(c, gin.H{"message": "Resource deleted successfully"})
}

// generateFileURL 生成文件访问URL
func (rc *ResourceController) generateFileURL(c *gin.Context, filePath string) string {
	scheme := "http"
	if c.Request.TLS != nil {
		scheme = "https"
	}
	
	// 将文件路径转换为URL路径
	urlPath := strings.ReplaceAll(filePath, "\\", "/")
	if strings.HasPrefix(urlPath, "./") {
		urlPath = urlPath[2:]
	}
	
	return fmt.Sprintf("%s://%s/%s", scheme, c.Request.Host, urlPath)
}