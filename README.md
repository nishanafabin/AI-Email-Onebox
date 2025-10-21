# ReachInbox Onebox - Real-Time AI Email Management

A real-time AI-powered email onebox system with IMAP synchronization, full-text search, and RAG capabilities.

## Architecture

- **IMAP Sync Service**: Real-time email synchronization
- **Persistence Layer**: Elasticsearch for search + Qdrant for vector storage
- **API Layer**: Node.js/TypeScript REST API

## Quick Start

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Services**:
   ```bash
   docker-compose up -d
   ```

3. **Configure Environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

4. **Run Development Server**:
   ```bash
   npm run dev
   ```

## Services

- **Elasticsearch**: http://localhost:9200
- **Qdrant**: http://localhost:6333
- **API**: http://localhost:3000

## Health Check

```bash
curl http://localhost:3000/health
```

## Project Structure

```
src/
├── index.ts          # Main entry point
├── services/         # Core services
│   ├── imap.ts      # IMAP synchronization
│   └── elasticsearch.ts # Search service
├── models/          # Data models
├── routes/          # API routes
└── utils/           # Utilities
```