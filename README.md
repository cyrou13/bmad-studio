# BMAD Studio

A local web application that allows non-technical users to manage BMAD agents via Claude Code through a modern, friendly UI.

## Features

- 📁 **Project Management** - Create, list, and delete projects
- 🔧 **BMAD Installation** - Automated BMAD method installation
- 🤖 **Agent Discovery** - Scan and display available agents
- 💬 **Interactive Sessions** - Chat with agents in a split UI interface
- 📂 **File Browser** - Browse, view, and download project files
- 🌍 **Multi-language Support** - English and French
- 🌙 **Dark Mode** - System-aware theme with manual toggle
- 🐳 **Docker Support** - Production-ready containerization

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + React 18 + Tailwind CSS + shadcn/ui
- **Realtime**: Socket.IO via custom Node.js server
- **Backend**: Next.js API Routes + Prisma (SQLite)
- **Process Management**: execa + Claude Code CLI
- **Testing**: Vitest (unit/component) + Playwright (E2E)

## Quick Start

### Prerequisites

- Node.js 20 or higher
- npm or yarn
- Claude Code CLI installed globally (`npm install -g @anthropic-ai/claude-code`)

### Installation & Running

```bash
# Clone or navigate to the project
cd bmad-studio

# Run the startup script (handles everything)
./start.sh
```

The startup script will:
- Create .env file if it doesn't exist
- Install dependencies
- Generate Prisma client
- Set up the database
- Create workspaces directory
- Start the development server

**Access the application at: http://localhost:3000**

### Manual Setup (Alternative)

If you prefer to run commands manually:

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Generate Prisma client
npx prisma generate

# Set up database
npx prisma db push

# Create workspaces directory
mkdir -p workspaces

# Start development server
npm run dev
```

### Stopping the Server

```bash
./stop.sh
```

Or press `Ctrl+C` if running in the foreground.

## Docker Deployment

### Building and Running

```bash
# Build the Docker image
docker compose -f docker/docker-compose.yml build

# Start the container
docker compose -f docker/docker-compose.yml up -d

# View logs
docker compose -f docker/docker-compose.yml logs -f

# Stop the container
docker compose -f docker/docker-compose.yml down
```

The Docker setup includes:
- Multi-stage build for optimized image size
- Persistent volumes for database and workspaces
- Healthcheck endpoint
- Automatic restart on failure

**Access the application at: http://localhost:3000**

## Development

### Available Scripts

- `npm run dev` - Start development server (port 3000)
- `npm run build` - Production build
- `npm start` - Start production server
- `npm run lint` - Lint and format check
- `npm run lint:fix` - Fix linting and formatting issues
- `npm run test` - Run unit tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:e2e` - Run E2E tests (requires dev server running)
- `npm run test:e2e:ui` - Run E2E tests with Playwright UI
- `npm run db:push` - Apply Prisma schema changes
- `npm run db:studio` - Open Prisma Studio (database GUI)

### Project Structure

```
bmad-studio/
├── src/
│   ├── app/              # Next.js App Router pages and API routes
│   ├── components/       # React components
│   └── lib/             # Utilities, validators, services
├── prisma/              # Database schema and migrations
├── public/              # Static assets
├── tests/               # Unit and E2E tests
├── workspaces/          # Project workspaces (created at runtime)
├── server.js            # Custom server with Socket.IO
├── start.sh            # Startup script
└── stop.sh             # Stop script
```

### Environment Variables

Create a `.env` file in the project root:

```bash
# Workspace directory (relative or absolute path)
WORKSPACE_ROOT=./workspaces

# Database location
DATABASE_URL=file:./prisma/bmad-studio.db

# Server port
PORT=3000
```

## Testing

### Unit Tests

```bash
npm run test
```

### E2E Tests

```bash
# Start dev server first
npm run dev

# In another terminal
npm run test:e2e

# Or with UI
npm run test:e2e:ui
```

## Documentation

- **Architecture**: See `docs/architecture.md`
- **File Structure**: See `docs/file-structure.md`
- **Features**: See `docs/features/` for individual feature specs
- **Development Guide**: See `CLAUDE.md`

## Troubleshooting

### Port already in use

If port 3000 is already in use:

```bash
# Find the process using port 3000
lsof -i :3000

# Kill it
kill -9 <PID>

# Or change the port in .env
PORT=3001
```

### Database errors

Reset the database:

```bash
rm prisma/bmad-studio.db
npx prisma db push
```

### Prisma client issues

Regenerate the Prisma client:

```bash
npx prisma generate
```

### Module not found errors

Reinstall dependencies:

```bash
rm -rf node_modules package-lock.json
npm install
```

## Contributing

1. Check `docs/backlog.md` for planned features
2. Follow the coding conventions in `CLAUDE.md`
3. Write tests for new features
4. Run `npm run lint:fix` before committing

## License

Private project - All rights reserved
