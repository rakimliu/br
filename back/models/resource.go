package models

import (
	"time"

	"gorm.io/gorm"
)

type ResourceType string

const (
	ResourceTypeImage    ResourceType = "image"
	ResourceTypeVideo    ResourceType = "video"
	ResourceTypeAudio    ResourceType = "audio"
	ResourceTypeDocument ResourceType = "document"
	ResourceTypeOther    ResourceType = "other"
)

type Resource struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	Title       string         `json:"title" gorm:"not null" validate:"required,min=1,max=200"`
	Description string         `json:"description"`
	Type        ResourceType   `json:"type" gorm:"not null" validate:"required,oneof=image video audio document other"`
	FileName    string         `json:"file_name" gorm:"not null"`
	FilePath    string         `json:"file_path" gorm:"not null"`
	FileSize    int64          `json:"file_size" gorm:"not null"`
	MimeType    string         `json:"mime_type" gorm:"not null"`
	URL         string         `json:"url" gorm:"-"`
	ThumbnailURL string        `json:"thumbnail_url" gorm:"-"`
	CreatedBy   uint           `json:"created_by" gorm:"not null"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`

	// 关联关系
	Creator User `json:"creator,omitempty" gorm:"foreignKey:CreatedBy"`
	Tags    []Tag `json:"tags,omitempty" gorm:"many2many:resource_tags;"`
}

type CreateResourceRequest struct {
	Title       string   `json:"title" validate:"required,min=1,max=200"`
	Description string   `json:"description"`
	TagIDs      []uint   `json:"tag_ids"`
}

type UpdateResourceRequest struct {
	Title       string   `json:"title" validate:"required,min=1,max=200"`
	Description string   `json:"description"`
	TagIDs      []uint   `json:"tag_ids"`
}

type ResourceQuery struct {
	Page     int          `form:"page" validate:"min=1"`
	PageSize int          `form:"page_size" validate:"min=1,max=100"`
	Type     ResourceType `form:"type"`
	TagID    uint         `form:"tag_id"`
	Keyword  string       `form:"keyword"`
	SortBy   string       `form:"sort_by" validate:"oneof=created_at updated_at title file_size"`
	Order    string       `form:"order" validate:"oneof=asc desc"`
}