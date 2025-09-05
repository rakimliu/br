package models

import (
	"time"

	"gorm.io/gorm"
)

type Tag struct {
	ID            uint           `json:"id" gorm:"primaryKey"`
	Code          string         `json:"code" gorm:"uniqueIndex;not null" validate:"required,min=2,max=20"`
	Name          string         `json:"name" gorm:"not null" validate:"required,min=1,max=100"`
	Color         string         `json:"color" gorm:"default:#1890ff" validate:"required"`
	Description   string         `json:"description"`
	ResourceCount int            `json:"resource_count" gorm:"-"`
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
	DeletedAt     gorm.DeletedAt `json:"-" gorm:"index"`

	// 关联关系
	Resources []Resource `json:"resources,omitempty" gorm:"many2many:resource_tags;"`
	Articles  []Article  `json:"articles,omitempty" gorm:"many2many:article_tags;"`
}

type CreateTagRequest struct {
	Code        string `json:"code" validate:"required,min=2,max=20"`
	Name        string `json:"name" validate:"required,min=1,max=100"`
	Color       string `json:"color" validate:"required"`
	Description string `json:"description"`
}

type UpdateTagRequest struct {
	Name        string `json:"name" validate:"required,min=1,max=100"`
	Color       string `json:"color" validate:"required"`
	Description string `json:"description"`
}