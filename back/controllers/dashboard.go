package controllers

import (
	"net/http"
	"resource-management-backend/models"
	"resource-management-backend/utils"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type DashboardController struct {
	db *gorm.DB
}

type DashboardStats struct {
	TotalResources int64                    `json:"total_resources"`
	TotalArticles  int64                    `json:"total_articles"`
	TotalTags      int64                    `json:"total_tags"`
	TotalUsers     int64                    `json:"total_users"`
	RecentStats    RecentStats              `json:"recent_stats"`
	ResourceTypes  []ResourceTypeCount      `json:"resource_types"`
	ArticleStatus  []ArticleStatusCount     `json:"article_status"`
	TopTags        []TagUsageCount          `json:"top_tags"`
	RecentActivity []ActivityItem           `json:"recent_activity"`
}

type RecentStats struct {
	ResourcesThisWeek int64 `json:"resources_this_week"`
	ArticlesThisWeek  int64 `json:"articles_this_week"`
	ResourcesThisMonth int64 `json:"resources_this_month"`
	ArticlesThisMonth  int64 `json:"articles_this_month"`
}

type ResourceTypeCount struct {
	Type  string `json:"type"`
	Count int64  `json:"count"`
}

type ArticleStatusCount struct {
	Status string `json:"status"`
	Count  int64  `json:"count"`
}

type TagUsageCount struct {
	Tag   models.Tag `json:"tag"`
	Count int64      `json:"count"`
}

type ActivityItem struct {
	Type      string    `json:"type"`      // resource, article
	Action    string    `json:"action"`    // created, updated, published
	Title     string    `json:"title"`
	Author    string    `json:"author"`
	CreatedAt time.Time `json:"created_at"`
}

func NewDashboardController(db *gorm.DB) *DashboardController {
	return &DashboardController{
		db: db,
	}
}

// GetDashboardStats 获取仪表板统计数据
func (dc *DashboardController) GetDashboardStats(c *gin.Context) {
	stats := DashboardStats{}

	// 基础统计
	dc.db.Model(&models.Resource{}).Count(&stats.TotalResources)
	dc.db.Model(&models.Article{}).Count(&stats.TotalArticles)
	dc.db.Model(&models.Tag{}).Count(&stats.TotalTags)
	dc.db.Model(&models.User{}).Count(&stats.TotalUsers)

	// 最近统计
	stats.RecentStats = dc.getRecentStats()

	// 资源类型统计
	stats.ResourceTypes = dc.getResourceTypeStats()

	// 文章状态统计
	stats.ArticleStatus = dc.getArticleStatusStats()

	// 热门标签
	stats.TopTags = dc.getTopTags(10)

	// 最近活动
	stats.RecentActivity = dc.getRecentActivity(20)

	utils.SuccessResponse(c, stats)
}

// GetUserStats 获取用户个人统计
func (dc *DashboardController) GetUserStats(c *gin.Context) {
	userID, _ := c.Get("user_id")

	type UserStats struct {
		MyResources      int64 `json:"my_resources"`
		MyArticles       int64 `json:"my_articles"`
		MyDraftArticles  int64 `json:"my_draft_articles"`
		MyPublishedArticles int64 `json:"my_published_articles"`
		TotalViews       int64 `json:"total_views"`
	}

	stats := UserStats{}

	// 我的资源数量
	dc.db.Model(&models.Resource{}).Where("created_by = ?", userID).Count(&stats.MyResources)

	// 我的文章数量
	dc.db.Model(&models.Article{}).Where("author_id = ?", userID).Count(&stats.MyArticles)

	// 我的草稿文章
	dc.db.Model(&models.Article{}).Where("author_id = ? AND status = ?", userID, models.ArticleStatusDraft).Count(&stats.MyDraftArticles)

	// 我的已发布文章
	dc.db.Model(&models.Article{}).Where("author_id = ? AND status = ?", userID, models.ArticleStatusPublished).Count(&stats.MyPublishedArticles)

	// 总浏览量
	dc.db.Model(&models.Article{}).Where("author_id = ?", userID).Select("COALESCE(SUM(view_count), 0)").Scan(&stats.TotalViews)

	utils.SuccessResponse(c, stats)
}

// getRecentStats 获取最近统计数据
func (dc *DashboardController) getRecentStats() RecentStats {
	stats := RecentStats{}

	now := time.Now()
	weekAgo := now.AddDate(0, 0, -7)
	monthAgo := now.AddDate(0, -1, 0)

	// 本周资源
	dc.db.Model(&models.Resource{}).Where("created_at >= ?", weekAgo).Count(&stats.ResourcesThisWeek)

	// 本周文章
	dc.db.Model(&models.Article{}).Where("created_at >= ?", weekAgo).Count(&stats.ArticlesThisWeek)

	// 本月资源
	dc.db.Model(&models.Resource{}).Where("created_at >= ?", monthAgo).Count(&stats.ResourcesThisMonth)

	// 本月文章
	dc.db.Model(&models.Article{}).Where("created_at >= ?", monthAgo).Count(&stats.ArticlesThisMonth)

	return stats
}

// getResourceTypeStats 获取资源类型统计
func (dc *DashboardController) getResourceTypeStats() []ResourceTypeCount {
	var results []ResourceTypeCount

	rows, err := dc.db.Model(&models.Resource{}).
		Select("type, COUNT(*) as count").
		Group("type").
		Rows()

	if err != nil {
		return results
	}
	defer rows.Close()

	for rows.Next() {
		var item ResourceTypeCount
		rows.Scan(&item.Type, &item.Count)
		results = append(results, item)
	}

	return results
}

// getArticleStatusStats 获取文章状态统计
func (dc *DashboardController) getArticleStatusStats() []ArticleStatusCount {
	var results []ArticleStatusCount

	rows, err := dc.db.Model(&models.Article{}).
		Select("status, COUNT(*) as count").
		Group("status").
		Rows()

	if err != nil {
		return results
	}
	defer rows.Close()

	for rows.Next() {
		var item ArticleStatusCount
		rows.Scan(&item.Status, &item.Count)
		results = append(results, item)
	}

	return results
}

// getTopTags 获取热门标签
func (dc *DashboardController) getTopTags(limit int) []TagUsageCount {
	var results []TagUsageCount

	// 查询标签使用次数（资源 + 文章）
	query := `
		SELECT t.*, 
			(COALESCE(r.resource_count, 0) + COALESCE(a.article_count, 0)) as total_count
		FROM tags t
		LEFT JOIN (
			SELECT tag_id, COUNT(*) as resource_count 
			FROM resource_tags 
			GROUP BY tag_id
		) r ON t.id = r.tag_id
		LEFT JOIN (
			SELECT tag_id, COUNT(*) as article_count 
			FROM article_tags 
			GROUP BY tag_id
		) a ON t.id = a.tag_id
		ORDER BY total_count DESC
		LIMIT ?
	`

	rows, err := dc.db.Raw(query, limit).Rows()
	if err != nil {
		return results
	}
	defer rows.Close()

	for rows.Next() {
		var item TagUsageCount
		var totalCount int64
		dc.db.ScanRows(rows, &item.Tag)
		rows.Scan(&item.Tag.ID, &item.Tag.Code, &item.Tag.Name, &item.Tag.Color, 
			&item.Tag.Description, &item.Tag.CreatedAt, &item.Tag.UpdatedAt, &totalCount)
		item.Count = totalCount
		results = append(results, item)
	}

	return results
}

// getRecentActivity 获取最近活动
func (dc *DashboardController) getRecentActivity(limit int) []ActivityItem {
	var activities []ActivityItem

	// 获取最近的资源
	var resources []models.Resource
	dc.db.Preload("Creator").Order("created_at DESC").Limit(limit/2).Find(&resources)

	for _, resource := range resources {
		activities = append(activities, ActivityItem{
			Type:      "resource",
			Action:    "created",
			Title:     resource.Title,
			Author:    resource.Creator.Username,
			CreatedAt: resource.CreatedAt,
		})
	}

	// 获取最近的文章
	var articles []models.Article
	dc.db.Preload("Author").Order("created_at DESC").Limit(limit/2).Find(&articles)

	for _, article := range articles {
		action := "created"
		if article.Status == models.ArticleStatusPublished && article.PublishedAt != nil {
			action = "published"
		}

		activities = append(activities, ActivityItem{
			Type:      "article",
			Action:    action,
			Title:     article.Title,
			Author:    article.Author.Username,
			CreatedAt: article.CreatedAt,
		})
	}

	// 按时间排序
	for i := 0; i < len(activities)-1; i++ {
		for j := i + 1; j < len(activities); j++ {
			if activities[i].CreatedAt.Before(activities[j].CreatedAt) {
				activities[i], activities[j] = activities[j], activities[i]
			}
		}
	}

	// 限制数量
	if len(activities) > limit {
		activities = activities[:limit]
	}

	return activities
}