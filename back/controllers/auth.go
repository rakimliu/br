package controllers

import (
	"net/http"
	"resource-management-backend/config"
	"resource-management-backend/models"
	"resource-management-backend/utils"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"gorm.io/gorm"
)

type AuthController struct {
	db        *gorm.DB
	config    *config.Config
	validator *validator.Validate
}

func NewAuthController(db *gorm.DB, config *config.Config) *AuthController {
	return &AuthController{
		db:        db,
		config:    config,
		validator: validator.New(),
	}
}

// Register 用户注册
func (ac *AuthController) Register(c *gin.Context) {
	var req models.RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid request format")
		return
	}

	if err := ac.validator.Struct(&req); err != nil {
		utils.ValidationErrorResponse(c, err)
		return
	}

	// 检查用户名是否已存在
	var existingUser models.User
	if err := ac.db.Where("username = ? OR email = ?", req.Username, req.Email).First(&existingUser).Error; err == nil {
		utils.ErrorResponse(c, http.StatusConflict, "Username or email already exists")
		return
	}

	// 加密密码
	hashedPassword, err := utils.HashPassword(req.Password)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to hash password")
		return
	}

	// 创建用户
	user := models.User{
		Username: req.Username,
		Email:    req.Email,
		Password: hashedPassword,
		Role:     "user",
		IsActive: true,
	}

	if err := ac.db.Create(&user).Error; err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to create user")
		return
	}

	// 生成JWT token
	token, err := utils.GenerateJWT(user.ID, user.Username, user.Role, ac.config.JWTSecret, ac.config.JWTExpireHours)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to generate token")
		return
	}

	utils.SuccessResponse(c, models.LoginResponse{
		Token: token,
		User:  user,
	})
}

// Login 用户登录
func (ac *AuthController) Login(c *gin.Context) {
	var req models.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid request format")
		return
	}

	if err := ac.validator.Struct(&req); err != nil {
		utils.ValidationErrorResponse(c, err)
		return
	}

	// 查找用户
	var user models.User
	if err := ac.db.Where("username = ? OR email = ?", req.Username, req.Username).First(&user).Error; err != nil {
		utils.ErrorResponse(c, http.StatusUnauthorized, "Invalid credentials")
		return
	}

	// 验证密码
	if !utils.CheckPassword(req.Password, user.Password) {
		utils.ErrorResponse(c, http.StatusUnauthorized, "Invalid credentials")
		return
	}

	// 检查用户是否激活
	if !user.IsActive {
		utils.ErrorResponse(c, http.StatusUnauthorized, "Account is inactive")
		return
	}

	// 生成JWT token
	token, err := utils.GenerateJWT(user.ID, user.Username, user.Role, ac.config.JWTSecret, ac.config.JWTExpireHours)
	if err != nil {
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to generate token")
		return
	}

	utils.SuccessResponse(c, models.LoginResponse{
		Token: token,
		User:  user,
	})
}

// GetProfile 获取用户信息
func (ac *AuthController) GetProfile(c *gin.Context) {
	user, _ := c.Get("user")
	utils.SuccessResponse(c, user)
}