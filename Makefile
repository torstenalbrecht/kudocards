.PHONY: dev build down logs ps migrate db-shell

dev:
	docker compose --env-file .env up -d

build:
	docker compose --env-file .env up -d --build

down:
	docker compose down

logs:
	docker compose logs -f --tail=50

ps:
	docker compose ps

migrate:
	docker compose run --rm db-migrate

db-shell:
	docker compose exec postgres psql -U vetcover vetcover

dev-llm:
	docker compose --env-file .env --profile local-llm up -d

load-model:
	docker compose exec ollama ollama create vetcover -f /models/Modelfile

# ---- Deploy ----------------------------------------------------

deploy:
	@bash deploy.sh $(SERVER)
