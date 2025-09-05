package routes

import (
	"resource-management-backend/config"
	"resource-management-backend/controllers"
	"resource-management-backend/middleware"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func SetupRoutes(db *gorm.DB, cfg *config.Config) *gin.Engine {
	router := gin.Default()

	// 中间件
	router.Use(middleware.CORSMiddleware(cfg))

	// 初始化控制器
	authController := controllers.NewAuthController(db, cfg)
	tagController := controllers.NewTagController(db)
	resourceController := controllers.NewResourceController(db, cfg)
	articleController := controllers.NewArticleController(db)
	searchController := controllers.NewSearchController(db, cfg)
	dashboardController := controllers.NewDashboardController(db)

	// 公开路由
	public := router.Group("/api/v1")
	{
		// 认证相关
		auth := public.Group("/auth")
		{
			auth.POST("/register", authController.Register)
			auth.POST("/login", authController.Login)
		}

		// 公开搜索 (可选择是否需要认证)
		search := public.Group("/search")
		{
			search.GET("", searchController.Search)
			search.GET("/resources", searchController.SearchResources)
			search.GET("/articles", searchController.SearchArticles)
			search.GET("/tags", searchController.SearchTags)
		}
	}

	// 需要认证的路由
	protected := router.Group("/api/v1")
	protected.Use(middleware.AuthMiddleware(db, cfg))
	{
		// 用户信息
		protected.GET("/profile", authController.GetProfile)

		// 仪表板统计
		dashboard := protected.Group("/dashboard")
		{
			dashboard.GET("/stats", dashboardController.GetDashboardStats)
			dashboard.GET("/user-stats", dashboardController.GetUserStats)
		}

		// 标签管理
		tags := protected.Group("/tags")
		{
			tags.GET("", tagController.GetTags)
			tags.GET("/:id", tagController.GetTag)
			tags.POST("", tagController.CreateTag)
			tags.PUT("/:id", tagController.UpdateTag)
			tags.DELETE("/:id", tagController.DeleteTag)
		}

		// 资源管理
		resources := protected.Group("/resources")
		{
			resources.GET("", resourceController.GetResources)
			resources.GET("/:id", resourceController.GetResource)
			resources.POST("/upload", resourceController.UploadFile)
			resources.PUT("/:id", resourceController.UpdateResource)
			resources.DELETE("/:id", resourceController.DeleteResource)
		}

		// 文章管理
		articles := protected.Group("/articles")
		{
			articles.GET("", articleController.GetArticles)
			articles.GET("/:id", articleController.GetArticle)
			articles.POST("", articleController.CreateArticle)
			articles.PUT("/:id", articleController.UpdateArticle)
			articles.DELETE("/:id", articleController.DeleteArticle)
			articles.POST("/:id/publish", articleController.PublishArticle)
			articles.POST("/:id/archive", articleController.ArchiveArticle)
		}
	}

	// 静态文件服务 (用于文件访问)
	router.Static("/uploads", cfg.UploadPath)

	return router
}