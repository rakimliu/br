# Go parameters
GOCMD=go
GOBUILD=$(GOCMD) build
GOCLEAN=$(GOCMD) clean
GOTEST=$(GOCMD) test
GOGET=$(GOCMD) get
GOMOD=$(GOCMD) mod
BINARY_NAME=resource-management-backend
BINARY_UNIX=$(BINARY_NAME)_unix

# Build the application
build:
	$(GOBUILD) -o $(BINARY_NAME) -v ./...

# Build for Linux
build-linux:
	CGO_ENABLED=0 GOOS=linux GOARCH=amd64 $(GOBUILD) -o $(BINARY_UNIX) -v ./...

# Clean build files
clean:
	$(GOCLEAN)
	rm -f $(BINARY_NAME)
	rm -f $(BINARY_UNIX)

# Run the application
run:
	$(GOCMD) run main.go

# Run tests
test:
	$(GOTEST) -v ./...

# Download dependencies
deps:
	$(GOMOD) download
	$(GOMOD) tidy

# Install dependencies
install:
	$(GOGET) -u ./...

# Format code
fmt:
	$(GOCMD) fmt ./...

# Vet code
vet:
	$(GOCMD) vet ./...

# Create uploads directory
setup:
	mkdir -p uploads

# Development setup
dev-setup: deps setup
	cp .env.example .env
	@echo "Please edit .env file with your database configuration"

# Hot reload (requires air: go install github.com/cosmtrek/air@latest)
dev:
	air

# Database operations
db-create:
	mysql -u$(DB_USER) -p$(DB_PASSWORD) -h$(DB_HOST) -P$(DB_PORT) -e "CREATE DATABASE IF NOT EXISTS $(DB_NAME) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Help
help:
	@echo "Available commands:"
	@echo "  build      - Build the application"
	@echo "  build-linux- Build for Linux"
	@echo "  clean      - Clean build files"
	@echo "  run        - Run the application"
	@echo "  test       - Run tests"
	@echo "  deps       - Download dependencies"
	@echo "  install    - Install dependencies"
	@echo "  fmt        - Format code"
	@echo "  vet        - Vet code"
	@echo "  setup      - Create necessary directories"
	@echo "  dev-setup  - Setup development environment"
	@echo "  dev        - Run with hot reload (requires air)"
	@echo "  db-create  - Create database"
	@echo "  help       - Show this help"

.PHONY: build build-linux clean run test deps install fmt vet setup dev-setup dev db-create help