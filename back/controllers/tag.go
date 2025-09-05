package controllers

import (
	"net/http"
	"resource-management-backend/models"
	"resource-management-backend/utils"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"gorm.io/gorm"
)

type TagController struct {
	db        *gorm.DB
	validator *validator.Validate
}

func NewTagController(db *gorm.DB) *TagController {
	return &TagController{
		db:        db,
		validator: validator.New(),
	}
}

// GetTags 获取标签列表
func (tc *TagController) GetTags(c *gin.Context) {
	var tags []models.Tag
	
	query := tc.db.Model(&models.Tag{})
	
	// 搜索功能
	if keyword := c.Query("keyword"); keyword != "" {
		query = query.Where("name LIKE ? OR code LIKE ? OR description LIKE ?", 
			"%"+keyword+"%", "%"+keyword+"%", "%"+keyword+"%")
	}
	
	if err := query.Find(&tags).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch tags")
		return
	}

	// 计算每个标签的资源数量
	for i := range tags {
		var count int64
		tc.db.Model(&models.Resource{}).Joins("JOIN resource_tags ON resources.id = resource_tags.resource_id").
			Where("resource_tags.tag_id = ?", tags[i].ID).Count(&count)
		tags[i].ResourceCount = int(count)
	}

	utils.SuccessResponse(c, tags)
}

// GetTag 获取单个标签
func (tc *TagController) GetTag(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid tag ID")
		return
	}

	var tag models.Tag
	if err := tc.db.First(&tag, uint(id)).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			utils.ErrorResponse(c, http.StatusNotFound, "Tag not found")
		} else {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch tag")
		}
		return
	}

	// 计算资源数量
	var count int64
	tc.db.Model(&models.Resource{}).Joins("JOIN resource_tags ON resources.id = resource_tags.resource_id").
		Where("resource_tags.tag_id = ?", tag.ID).Count(&count)
	tag.ResourceCount = int(count)

	utils.SuccessResponse(c, tag)
}

// CreateTag 创建标签
func (tc *TagController) CreateTag(c *gin.Context) {
	var req models.CreateTagRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid request format")
		return
	}

	if err := tc.validator.Struct(&req); err != nil {
		utils.ValidationErrorResponse(c, err)
		return
	}

	// 检查code是否已存在
	var existingTag models.Tag
	if err := tc.db.Where("code = ?", req.Code).First(&existingTag).Error; err == nil {
		utils.ErrorResponse(c, http.StatusConflict, "Tag code already exists")
		return
	}

	tag := models.Tag{
		Code:        req.Code,
		Name:        req.Name,
		Color:       req.Color,
		Description: req.Description,
	}

	if err := tc.db.Create(&tag).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to create tag")
		return
	}

	utils.SuccessResponse(c, tag)
}

// UpdateTag 更新标签
func (tc *TagController) UpdateTag(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid tag ID")
		return
	}

	var req models.UpdateTagRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid request format")
		return
	}

	if err := tc.validator.Struct(&req); err != nil {
		utils.ValidationErrorResponse(c, err)
		return
	}

	var tag models.Tag
	if err := tc.db.First(&tag, uint(id)).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			utils.ErrorResponse(c, http.StatusNotFound, "Tag not found")
		} else {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch tag")
		}
		return
	}

	// 更新标签信息
	tag.Name = req.Name
	tag.Color = req.Color
	tag.Description = req.Description

	if err := tc.db.Save(&tag).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to update tag")
		return
	}

	utils.SuccessResponse(c, tag)
}

// DeleteTag 删除标签
func (tc *TagController) DeleteTag(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid tag ID")
		return
	}

	var tag models.Tag
	if err := tc.db.First(&tag, uint(id)).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			utils.ErrorResponse(c, http.StatusNotFound, "Tag not found")
		} else {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch tag")
		}
		return
	}

	// 删除标签关联关系
	tc.db.Exec("DELETE FROM resource_tags WHERE tag_id = ?", id)
	tc.db.Exec("DELETE FROM article_tags WHERE tag_id = ?", id)

	// 删除标签
	if err := tc.db.Delete(&tag).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to delete tag")
		return
	}

	utils.SuccessResponse(c, gin.H{"message": "Tag deleted successfully"})
}