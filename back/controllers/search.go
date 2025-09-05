package controllers

import (
	"math"
	"net/http"
	"resource-management-backend/config"
	"resource-management-backend/models"
	"resource-management-backend/utils"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type SearchController struct {
	db     *gorm.DB
	config *config.Config
}

type SearchQuery struct {
	Keyword  string `form:"keyword" binding:"required"`
	Type     string `form:"type"`     // all, resource, article, tag
	Page     int    `form:"page"`
	PageSize int    `form:"page_size"`
}

type SearchResult struct {
	Resources []models.Resource `json:"resources"`
	Articles  []models.Article  `json:"articles"`
	Tags      []models.Tag      `json:"tags"`
	Total     int64             `json:"total"`
}

func NewSearchController(db *gorm.DB, config *config.Config) *SearchController {
	return &SearchController{
		db:     db,
		config: config,
	}
}

// Search 全局搜索
func (sc *SearchController) Search(c *gin.Context) {
	var query SearchQuery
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
	if query.Type == "" {
		query.Type = "all"
	}

	keyword := "%" + query.Keyword + "%"
	offset := (query.Page - 1) * query.PageSize

	result := SearchResult{}
	var total int64

	switch query.Type {
	case "resource":
		resources, count := sc.searchResources(keyword, offset, query.PageSize)
		result.Resources = resources
		total = count
	case "article":
		articles, count := sc.searchArticles(keyword, offset, query.PageSize)
		result.Articles = articles
		total = count
	case "tag":
		tags, count := sc.searchTags(keyword, offset, query.PageSize)
		result.Tags = tags
		total = count
	default: // "all"
		// 搜索所有类型，每种类型限制数量
		limitPerType := query.PageSize / 3
		if limitPerType < 1 {
			limitPerType = 1
		}

		result.Resources, _ = sc.searchResources(keyword, 0, limitPerType)
		result.Articles, _ = sc.searchArticles(keyword, 0, limitPerType)
		result.Tags, _ = sc.searchTags(keyword, 0, limitPerType)

		// 计算总数
		total = int64(len(result.Resources) + len(result.Articles) + len(result.Tags))
	}

	result.Total = total

	// 计算分页信息
	totalPage := int(math.Ceil(float64(total) / float64(query.PageSize)))
	meta := utils.PaginationMeta{
		Page:      query.Page,
		PageSize:  query.PageSize,
		Total:     total,
		TotalPage: totalPage,
	}

	utils.PaginatedSuccessResponse(c, result, meta)
}

// SearchResources 搜索资源
func (sc *SearchController) SearchResources(c *gin.Context) {
	var query SearchQuery
	if err := c.ShouldBindQuery(&query); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid query parameters")
		return
	}

	if query.Page <= 0 {
		query.Page = 1
	}
	if query.PageSize <= 0 {
		query.PageSize = 20
	}

	keyword := "%" + query.Keyword + "%"
	offset := (query.Page - 1) * query.PageSize

	resources, total := sc.searchResources(keyword, offset, query.PageSize)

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

// SearchArticles 搜索文章
func (sc *SearchController) SearchArticles(c *gin.Context) {
	var query SearchQuery
	if err := c.ShouldBindQuery(&query); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid query parameters")
		return
	}

	if query.Page <= 0 {
		query.Page = 1
	}
	if query.PageSize <= 0 {
		query.PageSize = 20
	}

	keyword := "%" + query.Keyword + "%"
	offset := (query.Page - 1) * query.PageSize

	articles, total := sc.searchArticles(keyword, offset, query.PageSize)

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

// SearchTags 搜索标签
func (sc *SearchController) SearchTags(c *gin.Context) {
	var query SearchQuery
	if err := c.ShouldBindQuery(&query); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid query parameters")
		return
	}

	if query.Page <= 0 {
		query.Page = 1
	}
	if query.PageSize <= 0 {
		query.PageSize = 20
	}

	keyword := "%" + query.Keyword + "%"
	offset := (query.Page - 1) * query.PageSize

	tags, total := sc.searchTags(keyword, offset, query.PageSize)

	// 计算分页信息
	totalPage := int(math.Ceil(float64(total) / float64(query.PageSize)))
	meta := utils.PaginationMeta{
		Page:      query.Page,
		PageSize:  query.PageSize,
		Total:     total,
		TotalPage: totalPage,
	}

	utils.PaginatedSuccessResponse(c, tags, meta)
}

// searchResources 搜索资源的内部方法
func (sc *SearchController) searchResources(keyword string, offset, limit int) ([]models.Resource, int64) {
	var resources []models.Resource
	var total int64

	db := sc.db.Model(&models.Resource{}).
		Preload("Creator").
		Preload("Tags").
		Where("title LIKE ? OR description LIKE ? OR file_name LIKE ?", keyword, keyword, keyword)

	db.Count(&total)
	db.Order("created_at DESC").Offset(offset).Limit(limit).Find(&resources)

	// 生成文件URL
	for i := range resources {
		resources[i].URL = sc.generateFileURL(resources[i].FilePath)
		if utils.GetResourceType(resources[i].MimeType) == models.ResourceTypeImage {
			resources[i].ThumbnailURL = resources[i].URL
		}
	}

	return resources, total
}

// searchArticles 搜索文章的内部方法
func (sc *SearchController) searchArticles(keyword string, offset, limit int) ([]models.Article, int64) {
	var articles []models.Article
	var total int64

	db := sc.db.Model(&models.Article{}).
		Preload("Author").
		Preload("Tags").
		Where("title LIKE ? OR content LIKE ? OR summary LIKE ?", keyword, keyword, keyword).
		Where("status = ?", models.ArticleStatusPublished) // 只搜索已发布的文章

	db.Count(&total)
	db.Order("created_at DESC").Offset(offset).Limit(limit).Find(&articles)

	return articles, total
}

// searchTags 搜索标签的内部方法
func (sc *SearchController) searchTags(keyword string, offset, limit int) ([]models.Tag, int64) {
	var tags []models.Tag
	var total int64

	db := sc.db.Model(&models.Tag{}).
		Where("name LIKE ? OR code LIKE ? OR description LIKE ?", keyword, keyword, keyword)

	db.Count(&total)
	db.Order("created_at DESC").Offset(offset).Limit(limit).Find(&tags)

	// 计算每个标签的资源数量
	for i := range tags {
		var count int64
		sc.db.Model(&models.Resource{}).
			Joins("JOIN resource_tags ON resources.id = resource_tags.resource_id").
			Where("resource_tags.tag_id = ?", tags[i].ID).
			Count(&count)
		tags[i].ResourceCount = int(count)
	}

	return tags, total
}

// generateFileURL 生成文件访问URL
func (sc *SearchController) generateFileURL(filePath string) string {
	// 简化处理，实际应该根据配置生成完整URL
	urlPath := strings.ReplaceAll(filePath, "\\", "/")
	if strings.HasPrefix(urlPath, "./") {
		urlPath = urlPath[2:]
	}
	return "/" + urlPath
}