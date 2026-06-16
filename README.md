# NovaBite Insights — RevMind AI Assignment

A conversational business intelligence tool for NovaBite Consumer Goods.

## Tech Stack
- **Backend:** Node.js, Express, SQLite (better-sqlite3)
- **Frontend:** React (Vite), Recharts, React Router
- **AI:** OpenAI GPT-4o Mini

## How to Run Locally

### Prerequisites
- Node.js 18+
- An OpenAI API key

### 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/novabite-insights.git
cd novabite-insights

### 2. Backend setup
cd backend
cp ../.env.example .env
# Add your OPENAI_API_KEY to .env
npm install
node seed.js
npm run dev

### 3. Frontend setup (new terminal)
cd frontend
npm install
npm run dev

### 4. Open
- Frontend: http://localhost:5174/
- Backend: http://localhost:3001

## LLM Used
OpenAI GPT-4o Mini — cost-effective, fast, and accurate for structured data Q&A.

## Prompt Design
The /api/chat endpoint runs SQL aggregations (by region, channel, category, product,
sales rep, quarter) and injects the results as context into the prompt. The model
is instructed to answer using only the provided data, preventing hallucination.

## What I'd Improve With More Time
- Streaming LLM responses (typewriter effect)
- Unit tests on backend routes
- Dashboard filters by date range and region
- Revenue breakdown chart by category

## Tradeoffs
- SQLite over PostgreSQL: sufficient for 1,000 rows, no infrastructure needed
- Static aggregated context in chat: fast and reliable, slightly less granular