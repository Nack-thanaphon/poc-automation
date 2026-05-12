.PHONY: help dev stack stack-down down docker-logs

help:
	@echo "POC Automation — Available commands:"
	@echo ""
	@echo "Development:"
	@echo "  dev              Start frontend + backend via Docker"
	@echo "  stack            Start database (PostgreSQL + Redis)"
	@echo "  stack-down       Stop database"
	@echo "  down             Stop ALL Docker services"
	@echo "  docker-logs      View Docker logs"
	@echo ""
	@echo "Backend (local):"
	@echo "  cd backend && pnpm start:dev"
	@echo ""
	@echo "Frontend (local):"
	@echo "  cd frontend && pnpm dev"

dev:
	@echo "Starting development servers..."
	@echo "Frontend: http://localhost:3000"
	@echo "Backend:  http://localhost:3001"
	@docker-compose -f docker-compose.yml up -d --build

stack:
	@echo "Starting database stack (PostgreSQL + Redis)..."
	@docker-compose -f docker-compose.stack.yml up -d
	@echo "PostgreSQL: localhost:5433"
	@echo "Redis:      localhost:6379"

stack-down:
	@echo "Stopping database stack..."
	@docker-compose -f docker-compose.stack.yml down

down:
	@echo "Stopping all Docker services..."
	@docker-compose -f docker-compose.yml down || true
	@docker-compose -f docker-compose.stack.yml down || true
	@echo "✅ All services stopped"

docker-logs:
	@docker-compose logs -f
