#!/bin/bash

# BMAD Studio Stop Script

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🛑 Stopping BMAD Studio...${NC}"

# Find and kill the node server process
pkill -f "node server.js" && echo -e "${GREEN}✅ Server stopped${NC}" || echo -e "${RED}❌ No running server found${NC}"
