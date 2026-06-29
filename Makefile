APP_NAME=go_api

# Database Connections
DB_URL=postgres://postgres:passd@localhost:5434/sarathi?sslmode=disable
DB_URL_DOCKER=postgres://postgres:passd@postgres:5432/sarathi?sslmode=disable

# Corrected paths relative to the Root Directory
MIGRATIONS_DIR=backend/database/migrations
SCHEMA=backend/database/schema.sql

.PHONY: up down restart logs dev build-local run-local migrate-apply migrate-apply-docker migrate-diff migrate-status migrate-lint migrate-hash clean force-permissions

# --- Docker Environment Control ---

up: force-permissions
	docker compose up --build

down:
	docker compose down

restart:
	docker compose down && docker compose up --build

logs:
	docker compose logs -f

# --- Automation & Permission Fixes ---

# Automatically fixes user/group container permission mismatches for the migrations folder
force-permissions:
	@echo "🔧 Ensuring proper folder permissions for Atlas..."
	sudo chmod -R 777 $(MIGRATIONS_DIR) || true
	@if [ -f "$(MIGRATIONS_DIR)/atlas.sum" ]; then \
		echo "🧹 Removing old checksum file to prevent sync errors..."; \
		sudo rm -f "$(MIGRATIONS_DIR)/atlas.sum"; \
		sudo rm -f backend/database/migrations/atlas.sum; \
	fi

# --- Atlas Database Migrations (Run from Root Context) ---

migrate-hash: force-permissions
	docker run --rm --user root -v $(PWD)/$(MIGRATIONS_DIR):/migrations:z arigaio/atlas:latest-alpine migrate hash --dir "file://migrations"
	
migrate-apply:
	docker run --rm --user root -v $(PWD)/$(MIGRATIONS_DIR):/migrations:z arigaio/atlas:latest-alpine migrate apply \
		--url "$(DB_URL)" \
		--dir "file://$(MIGRATIONS_DIR)"

migrate-apply-docker:
	docker run --rm --user root -v $(PWD)/$(MIGRATIONS_DIR):/migrations:z arigaio/atlas:latest-alpine migrate apply \
		--url "$(DB_URL_DOCKER)" \
		--dir "file://$(MIGRATIONS_DIR)"

migrate-diff:
	@test -n "$(name)" || (echo "❌ Please provide migration name: make migrate-diff name=your_name" && exit 1)
	atlas migrate diff $(name) \
		--dir "file://$(MIGRATIONS_DIR)" \
		--to "file://$(SCHEMA)" \
		--dev-url "docker://postgres/16/dev"

migrate-status:
	atlas migrate status \
		--url "$(DB_URL)" \
		--dir "file://$(MIGRATIONS_DIR)"

migrate-lint:
	atlas migrate lint \
		--dir "file://$(MIGRATIONS_DIR)"

# --- Local Host Machine Development (Outside Containers) ---

dev:
	cd backend && air -c .air.toml

build-local:
	cd backend && go build -o bin/$(APP_NAME) ./cmd/api

run-local:
	./backend/bin/$(APP_NAME)

clean:
	rm -rf backend/bin backend/tmp
	docker system prune -f