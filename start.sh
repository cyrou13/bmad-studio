#!/bin/bash
set -e

# BMAD Studio Startup Script

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║       BMAD Studio Startup Script      ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  No .env file found. Creating from template...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✅ Created .env file${NC}"
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    npm install
    echo -e "${GREEN}✅ Dependencies installed${NC}"
else
    echo -e "${GREEN}✅ Dependencies already installed${NC}"
fi

# Check if Prisma client is generated
if [ ! -d "node_modules/.prisma" ]; then
    echo -e "${YELLOW}🔧 Generating Prisma client...${NC}"
    npx prisma generate
    echo -e "${GREEN}✅ Prisma client generated${NC}"
else
    echo -e "${GREEN}✅ Prisma client already generated${NC}"
fi

# Check if database exists and push schema
echo -e "${YELLOW}🗄️  Setting up database...${NC}"
npx prisma db push --skip-generate
echo -e "${GREEN}✅ Database ready${NC}"

# Create workspaces directory if it doesn't exist
if [ ! -d "workspaces" ]; then
    echo -e "${YELLOW}📁 Creating workspaces directory...${NC}"
    mkdir -p workspaces
    echo -e "${GREEN}✅ Workspaces directory created${NC}"
fi

echo ""
echo -e "${BLUE}════════════════════════════════════════${NC}"
echo -e "${GREEN}🚀 Starting BMAD Studio...${NC}"
echo -e "${BLUE}════════════════════════════════════════${NC}"
echo ""

# Start the server
npm run dev
