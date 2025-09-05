package controllers

import (
	"fmt"
	"math"
	"net/http"
	"resource-management-backend/models"
	"resource-management-backend/utils"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"gorm.io/gorm"
)

type ArticleController struct {
	db        *gorm.DB
	validator *validator.Validate
}

func NewArticleController(db *gorm.DB) *ArticleController {
	return &ArticleController{
		db:        db,
		validator: validator.New(),
	}
}

// GetArticles 获取文章列表
func (ac *ArticleController) GetArticles(c *gin.Context) {
	var query models.ArticleQuery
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
	db := ac.db.Model(&models.Article{}).Preload("Author").Preload("Tags")

	// 状态筛选
	if query.Status != "" {
		db = db.Where("status = ?", query.Status)
	}

	// 作者筛选
	if query.AuthorID > 0 {
		db = db.Where("author_id = ?", query.AuthorID)
	}

	// 标签筛选
	if query.TagID > 0 {
		db = db.Joins("JOIN article_tags ON articles.id = article_tags.article_id").
			Where("article_tags.tag_id = ?", query.TagID)
	}

	// 关键词搜索
	if query.Keyword != "" {
		keyword := "%" + query.Keyword + "%"
		db = db.Where("title LIKE ? OR content LIKE ? OR summary LIKE ?", keyword, keyword, keyword)
	}

	// 计算总数
	var total int64
	db.Count(&total)

	// 分页和排序
	offset := (query.Page - 1) * query.PageSize
	orderBy := fmt.Sprintf("%s %s", query.SortBy, query.Order)
	
	var articles []models.Article
	if err := db.Order(orderBy).Offset(offset).Limit(query.PageSize).Find(&articles).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch articles")
		return
	}

	// 计算分页信息
	totalPage := int(math.Ceil(float64(total) / float64(query.PageSize)))
	meta := utils.PaginationMeta{
		Page:      query.Page,
		PageSize:  query.PageSize,
		Total:     total,
		TotalPage: totalPage,
	}

	utils.PaginatedSuccessResponse(c, articles, meta)
}

// GetArticle 获取单个文章
func (ac *ArticleController) GetArticle(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid article ID")
		return
	}

	var article models.Article
	if err := ac.db.Preload("Author").Preload("Tags").First(&article, uint(id)).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			utils.ErrorResponse(c, http.StatusNotFound, "Article not found")
		} else {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch article")
		}
		return
	}

	// 增加浏览量
	ac.db.Model(&article).UpdateColumn("view_count", gorm.Expr("view_count + ?", 1))
	article.ViewCount++

	utils.SuccessResponse(c, article)
}

// CreateArticle 创建文章
func (ac *ArticleController) CreateArticle(c *gin.Context) {
	var req models.CreateArticleRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid request format")
		return
	}

	if err := ac.validator.Struct(&req); err != nil {
		utils.ValidationErrorResponse(c, err)
		return
	}

	// 获取当前用户
	userID, _ := c.Get("user_id")

	// 创建文章
	article := models.Article{
		Title:    req.Title,
		Content:  req.Content,
		Summary:  req.Summary,
		Status:   models.ArticleStatus(req.Status),
		AuthorID: userID.(uint),
	}

	// 如果状态是已发布，设置发布时间
	if article.Status == models.ArticleStatusPublished {
		now := time.Now()
		article.PublishedAt = &now
	}

	// 开始事务
	tx := ac.db.Begin()

	// 创建文章
	if err := tx.Create(&article).Error; err != nil {
		tx.Rollback()
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to create article")
		return
	}

	// 关联标签
	if len(req.TagIDs) > 0 {
		var tags []models.Tag
		if err := tx.Where("id IN ?", req.TagIDs).Find(&tags).Error; err == nil {
			tx.Model(&article).Association("Tags").Append(tags)
		}
	}

	tx.Commit()

	// 加载关联数据
	ac.db.Preload("Author").Preload("Tags").First(&article, article.ID)

	utils.SuccessResponse(c, article)
}

// UpdateArticle 更新文章
func (ac *ArticleController) UpdateArticle(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid article ID")
		return
	}

	var req models.UpdateArticleRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid request format")
		return
	}

	if err := ac.validator.Struct(&req); err != nil {
		utils.ValidationErrorResponse(c, err)
		return
	}

	// 获取当前用户
	userID, _ := c.Get("user_id")
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var article models.Article
	if err := ac.db.First(&article, uint(id)).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			utils.ErrorResponse(c, http.StatusNotFound, "Article not found")
		} else {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch article")
		}
		return
	}

	// 检查权限（只有作者或管理员可以修改）
	if article.AuthorID != userID.(uint) && currentUser.Role != "admin" {
		utils.ErrorResponse(c, http.StatusForbidden, "Permission denied")
		return
	}

	// 开始事务
	tx := ac.db.Begin()

	// 更新文章信息
	oldStatus := article.Status
	article.Title = req.Title
	article.Content = req.Content
	article.Summary = req.Summary
	article.Status = models.ArticleStatus(req.Status)

	// 如果状态从非发布变为发布，设置发布时间
	if oldStatus != models.ArticleStatusPublished && article.Status == models.ArticleStatusPublished {
		now := time.Now()
		article.PublishedAt = &now
	}

	if err := tx.Save(&article).Error; err != nil {
		tx.Rollback()
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to update article")
		return
	}

	// 更新标签关联
	tx.Model(&article).Association("Tags").Clear()
	if len(req.TagIDs) > 0 {
		var tags []models.Tag
		if err := tx.Where("id IN ?", req.TagIDs).Find(&tags).Error; err == nil {
			tx.Model(&article).Association("Tags").Append(tags)
		}
	}

	tx.Commit()

	// 加载关联数据
	ac.db.Preload("Author").Preload("Tags").First(&article, article.ID)

	utils.SuccessResponse(c, article)
}

// DeleteArticle 删除文章
func (ac *ArticleController) DeleteArticle(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid article ID")
		return
	}

	// 获取当前用户
	userID, _ := c.Get("user_id")
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var article models.Article
	if err := ac.db.First(&article, uint(id)).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			utils.ErrorResponse(c, http.StatusNotFound, "Article not found")
		} else {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch article")
		}
		return
	}

	// 检查权限（只有作者或管理员可以删除）
	if article.AuthorID != userID.(uint) && currentUser.Role != "admin" {
		utils.ErrorResponse(c, http.StatusForbidden, "Permission denied")
		return
	}

	// 开始事务
	tx := ac.db.Begin()

	// 删除标签关联
	tx.Model(&article).Association("Tags").Clear()

	// 删除文章
	if err := tx.Delete(&article).Error; err != nil {
		tx.Rollback()
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to delete article")
		return
	}

	tx.Commit()

	utils.SuccessResponse(c, gin.H{"message": "Article deleted successfully"})
}

// PublishArticle 发布文章
func (ac *ArticleController) PublishArticle(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid article ID")
		return
	}

	// 获取当前用户
	userID, _ := c.Get("user_id")
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var article models.Article
	if err := ac.db.First(&article, uint(id)).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			utils.ErrorResponse(c, http.StatusNotFound, "Article not found")
		} else {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch article")
		}
		return
	}

	// 检查权限
	if article.AuthorID != userID.(uint) && currentUser.Role != "admin" {
		utils.ErrorResponse(c, http.StatusForbidden, "Permission denied")
		return
	}

	// 更新状态
	now := time.Now()
	article.Status = models.ArticleStatusPublished
	article.PublishedAt = &now

	if err := ac.db.Save(&article).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to publish article")
		return
	}

	// 加载关联数据
	ac.db.Preload("Author").Preload("Tags").First(&article, article.ID)

	utils.SuccessResponse(c, article)
}

// ArchiveArticle 归档文章
func (ac *ArticleController) ArchiveArticle(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid article ID")
		return
	}

	// 获取当前用户
	userID, _ := c.Get("user_id")
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var article models.Article
	if err := ac.db.First(&article, uint(id)).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			utils.ErrorResponse(c, http.StatusNotFound, "Article not found")
		} else {
			utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to fetch article")
		}
		return
	}

	// 检查权限
	if article.AuthorID != userID.(uint) && currentUser.Role != "admin" {
		utils.ErrorResponse(c, http.StatusForbidden, "Permission denied")
		return
	}

	// 更新状态
	article.Status = models.ArticleStatusArchived

	if err := ac.db.Save(&article).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to archive article")
		return
	}

	// 加载关联数据
	ac.db.Preload("Author").Preload("Tags").First(&article, article.ID)

	utils.SuccessResponse(c, article)
}