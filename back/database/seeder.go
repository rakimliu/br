package database

import (
	"resource-management-backend/models"
	"resource-management-backend/utils"
	"time"

	"gorm.io/gorm"
)

// SeedData 初始化种子数据
func SeedData(db *gorm.DB) error {
	// 检查是否已经有数据
	var userCount int64
	db.Model(&models.User{}).Count(&userCount)
	if userCount > 0 {
		return nil // 已有数据，跳过种子数据
	}

	// 创建管理员用户
	adminPassword, _ := utils.HashPassword("admin123")
	admin := models.User{
		Username: "admin",
		Email:    "admin@example.com",
		Password: adminPassword,
		Role:     "admin",
		IsActive: true,
	}
	db.Create(&admin)

	// 创建普通用户
	userPassword, _ := utils.HashPassword("user123")
	user := models.User{
		Username: "testuser",
		Email:    "user@example.com",
		Password: userPassword,
		Role:     "user",
		IsActive: true,
	}
	db.Create(&user)

	// 创建默认标签
	tags := []models.Tag{
		{
			Code:        "tech",
			Name:        "技术",
			Color:       "#1890ff",
			Description: "技术相关内容",
		},
		{
			Code:        "design",
			Name:        "设计",
			Color:       "#52c41a",
			Description: "设计相关内容",
		},
		{
			Code:        "business",
			Name:        "商业",
			Color:       "#faad14",
			Description: "商业相关内容",
		},
		{
			Code:        "education",
			Name:        "教育",
			Color:       "#722ed1",
			Description: "教育相关内容",
		},
		{
			Code:        "entertainment",
			Name:        "娱乐",
			Color:       "#eb2f96",
			Description: "娱乐相关内容",
		},
		{
			Code:        "news",
			Name:        "新闻",
			Color:       "#fa541c",
			Description: "新闻资讯",
		},
		{
			Code:        "tutorial",
			Name:        "教程",
			Color:       "#13c2c2",
			Description: "教程指南",
		},
		{
			Code:        "resource",
			Name:        "资源",
			Color:       "#2f54eb",
			Description: "资源分享",
		},
	}

	for _, tag := range tags {
		db.Create(&tag)
	}

	// 创建示例文章
	articles := []models.Article{
		{
			Title:     "欢迎使用资源管理系统",
			Content:   "这是一个功能强大的资源管理系统，支持文件上传、文章管理、标签分类等功能。",
			Summary:   "资源管理系统介绍",
			Status:    models.ArticleStatusPublished,
			AuthorID:  admin.ID,
			PublishedAt: &time.Time{},
		},
		{
			Title:     "如何使用标签管理功能",
			Content:   "标签管理功能可以帮助您更好地组织和分类您的资源和文章。您可以创建、编辑和删除标签。",
			Summary:   "标签管理使用指南",
			Status:    models.ArticleStatusPublished,
			AuthorID:  admin.ID,
			PublishedAt: &time.Time{},
		},
		{
			Title:     "文件上传最佳实践",
			Content:   "在上传文件时，请注意文件大小限制和支持的文件格式。建议为文件添加描述性的标题和标签。",
			Summary:   "文件上传指南",
			Status:    models.ArticleStatusDraft,
			AuthorID:  user.ID,
		},
	}

	for i, article := range articles {
		if article.Status == models.ArticleStatusPublished {
			now := time.Now().Add(time.Duration(-i) * time.Hour)
			article.PublishedAt = &now
		}
		db.Create(&article)

		// 为文章添加标签
		if i == 0 {
			// 第一篇文章添加"新闻"和"资源"标签
			db.Model(&article).Association("Tags").Append([]models.Tag{tags[5], tags[7]})
		} else if i == 1 {
			// 第二篇文章添加"教程"标签
			db.Model(&article).Association("Tags").Append([]models.Tag{tags[6]})
		} else if i == 2 {
			// 第三篇文章添加"技术"和"教程"标签
			db.Model(&article).Association("Tags").Append([]models.Tag{tags[0], tags[6]})
		}
	}

	return nil
}