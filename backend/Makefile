
APP_NAME=go_api

DB_URL=postgres://postgres:passd@localhost:5434/sarathi?sslmode=disable
DB_URL_DOCKER=postgres://postgres:passd@postgres:5432/sarathi?sslmode=disable

MIGRATIONS_DIR=database/migrations
SCHEMA=database/schema.sql

dev:
	air -c .air.toml

up:
	docker compose -f docker-compose.backend.yml up

down:
	docker compose -f docker-compose.backend.yml down

logs:
	docker compose logs -f

restart:
	make down && make up

build:
	go build -o bin/$(APP_NAME) ./cmd/api

run:
	./bin/$(APP_NAME)

seed:
	go run ./cmd/seeder

# Apply migrations (LOCAL DB)
migrate-apply:
	atlas migrate apply \
		--url "$(DB_URL)" \
		--dir "file://$(MIGRATIONS_DIR)"


# Apply migrations (DOCKER network)
migrate-apply-docker:
	atlas migrate apply \
		--url "$(DB_URL_DOCKER)" \
		--dir "file://$(MIGRATIONS_DIR)"


# Generate new migration from schema.sql
migrate-diff:
	@test -n "$(name)" || (echo "❌ Please provide migration name: make migrate-diff name=your_name" && exit 1)
	atlas migrate diff $(name) \
		--dir "file://$(MIGRATIONS_DIR)" \
		--to "file://$(SCHEMA)" \
		--dev-url "docker://postgres/16/dev"


# Check migration status
migrate-status:
	atlas migrate status \
		--url "$(DB_URL)" \
		--dir "file://$(MIGRATIONS_DIR)"


# Lint migrations (checks errors)
migrate-lint:
	atlas migrate lint \
		--dir "file://$(MIGRATIONS_DIR)"

migrate-hash:
	atlas migrate hash \
		--dir "file://$(MIGRATIONS_DIR)"

clean:
	rm -rf bin tmp
	docker system prune -f