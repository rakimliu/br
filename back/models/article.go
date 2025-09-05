package models

import (
	"time"

	"gorm.io/gorm"
)

type ArticleStatus string

const (
	ArticleStatusDraft     ArticleStatus = "draft"
	ArticleStatusPublished ArticleStatus = "published"
	ArticleStatusArchived  ArticleStatus = "archived"
)

type Article struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	Title       string         `json:"title" gorm:"not null" validate:"required,min=1,max=200"`
	Content     string         `json:"content" gorm:"type:longtext"`
	Summary     string         `json:"summary"`
	Status      ArticleStatus  `json:"status" gorm:"default:draft" validate:"oneof=draft published archived"`
	ViewCount   int            `json:"view_count" gorm:"default:0"`
	AuthorID    uint           `json:"author_id" gorm:"not null"`
	PublishedAt *time.Time     `json:"published_at"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`

	// 关联关系
	Author User `json:"author,omitempty" gorm:"foreignKey:AuthorID"`
	Tags   []Tag `json:"tags,omitempty" gorm:"many2many:article_tags;"`
}

type CreateArticleRequest struct {
	Title   string `json:"title" validate:"required,min=1,max=200"`
	Content string `json:"content"`
	Summary string `json:"summary"`
	Status  string `json:"status" validate:"oneof=draft published archived"`
	TagIDs  []uint `json:"tag_ids"`
}

type UpdateArticleRequest struct {
	Title   string `json:"title" validate:"required,min=1,max=200"`
	Content string `json:"content"`
	Summary string `json:"summary"`
	Status  string `json:"status" validate:"oneof=draft published archived"`
	TagIDs  []uint `json:"tag_ids"`
}

type ArticleQuery struct {
	Page     int           `form:"page" validate:"min=1"`
	PageSize int           `form:"page_size" validate:"min=1,max=100"`
	Status   ArticleStatus `form:"status"`
	TagID    uint          `form:"tag_id"`
	AuthorID uint          `form:"author_id"`
	Keyword  string        `form:"keyword"`
	SortBy   string        `form:"sort_by" validate:"oneof=created_at updated_at published_at title view_count"`
	Order    string        `form:"order" validate:"oneof=asc desc"`
}