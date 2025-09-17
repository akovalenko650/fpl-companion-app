#!/bin/bash

# FPL Companion App Setup Script
echo "🚀 Setting up FPL Companion App..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
npm install

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

# Check if PostgreSQL is running
echo "🗄️ Checking PostgreSQL connection..."
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL client not found. Please install PostgreSQL."
    echo "   On macOS: brew install postgresql"
    echo "   On Ubuntu: sudo apt-get install postgresql postgresql-contrib"
    echo "   On Windows: Download from https://www.postgresql.org/download/"
fi

# Check if Redis is available
echo "🔴 Checking Redis connection..."
if ! command -v redis-cli &> /dev/null; then
    echo "⚠️  Redis client not found. Please install Redis."
    echo "   On macOS: brew install redis"
    echo "   On Ubuntu: sudo apt-get install redis-server"
    echo "   On Windows: Download from https://redis.io/download"
fi

# Create environment file if it doesn't exist
if [ ! -f backend/.env ]; then
    echo "📝 Creating environment file..."
    cp backend/.env.example backend/.env
    echo "⚠️  Please edit backend/.env with your database credentials"
fi

# Create logs directory
mkdir -p backend/logs

echo ""
echo "🎉 Setup complete! Next steps:"
echo ""
echo "1. 📝 Edit backend/.env with your database credentials"
echo "2. 🗄️  Set up PostgreSQL database:"
echo "   - Create database: createdb fpl_companion"
echo "   - Run migrations: npm run db:migrate"
echo "3. 🔴 Start Redis server (if not already running)"
echo "4. 🚀 Start the development servers:"
echo "   - Frontend: npm run dev"
echo "   - Backend: npm run api"
echo ""
echo "📊 Access the app at: http://localhost:3000"
echo "🔧 API health check: http://localhost:3001/health"
echo ""
echo "📚 For more information, check the README.md file"

