#!/bin/bash

# Development Setup Script for Backend API
# This script automates the complete setup process for new developers

set -e  # Exit on any error

echo "🚀 Setting up Backend API development environment..."

# Check if required tools are installed
check_dependency() {
    if ! command -v "$1" &> /dev/null; then
        echo "❌ Error: $1 is not installed. Please install it first."
        exit 1
    fi
}

echo "📋 Checking dependencies..."
check_dependency "node"
check_dependency "pnpm"
check_dependency "docker"

# Check Node.js version
NODE_VERSION=$(node -v | cut -d 'v' -f 2 | cut -d '.' -f 1)
if [ "$NODE_VERSION" -lt 24 ]; then
    echo "❌ Error: Node.js version 24 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Dependencies check passed"

# Install package dependencies
echo "📦 Installing package dependencies..."
pnpm install

# Start Docker services
echo "🐳 Starting Docker services..."
if ! docker compose up -d; then
    echo "❌ Error: Failed to start Docker services"
    echo "💡 Make sure Docker is running and try again"
    exit 1
fi

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 5

# Generate Prisma client
echo "🔧 Generating Prisma client..."
pnpm run db:generate

# Run database migrations
echo "🗄️ Running database migrations..."
pnpm run db:migrate

# Seed the database
echo "🌱 Seeding database..."
pnpm run db:seed

# Build the application
echo "🔨 Building application..."
pnpm run build

# Run tests to verify everything works
echo "🧪 Running tests..."
pnpm run test

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "🔗 Next steps:"
echo "  1. Start development server: pnpm run start:dev"
echo "  2. Open API docs: http://localhost:3000/api/docs"
echo "  3. Health check: http://localhost:3000/api/health"
echo ""
echo "📚 Useful commands:"
echo "  - pnpm run dev:reset     Reset database"
echo "  - pnpm run test:watch    Run tests in watch mode"
echo "  - pnpm run db:studio     Open Prisma Studio"
echo ""