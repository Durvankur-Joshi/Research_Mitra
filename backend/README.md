# Research Assistant Backend

AI-powered research analysis API built with FastAPI, LangGraph, Gemini, and Supabase.

---

## Tech Stack

| Purpose | Technology |
|---|---|
| API Framework | FastAPI |
| LLM | Google Gemini 1.5 Flash |
| Agent Framework | LangChain |
| Workflow Engine | LangGraph |
| Research Search | Tavily |
| Embeddings | sentence-transformers (all-MiniLM-L6-v2) |
| Vector DB | Supabase pgvector |
| PDF Parsing | PyMuPDF |
| Database | PostgreSQL via Supabase |
| Auth | Supabase Auth |
| Async Server | Uvicorn |

---

## Setup

### 1. Clone & install dependencies

```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure environment

```bash
cp .env.example .env
# Fill in your API keys in .env
```

### 3. Set up Supabase

In your Supabase project, open **SQL Editor** and run the SQL from `app/db/models.py`.
This creates:
- `papers` table with pgvector index
- `chat_history` table
- `match_papers` and `match_papers_filtered` RPC functions

### 4. Run the server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API docs available at: http://localhost:8000/docs

---

## API Endpoints

### `POST /api/analyze-topic`
Analyze a research topic end-to-end.

```json
{
  "topic": "transformer neural networks",
  "max_results": 10
}
```

### `POST /api/upload-pdf`
Upload a research PDF for RAG indexing.

Form fields:
- `file`: PDF file
- `topic`: optional topic label (default: "general")

### `POST /api/chat`
Ask the AI research assistant a question.

```json
{
  "message": "What are the main limitations of transformer models?",
  "session_id": "optional-session-uuid",
  "topic": "optional-topic-filter"
}
```

### `POST /api/auth/signup`
### `POST /api/auth/login`
### `GET /api/health`

---

## Architecture Flows

### Flow 1 — Topic Research
```
User topic → Tavily fetch → Clean → Chunk → Embed → Store in Supabase
→ KMeans cluster → Gap analysis → ONE Gemini summary call → Response
```

### Flow 2 — PDF Upload
```
PDF upload → PyMuPDF extract → Chunk → Embed → Store in Supabase vector DB
```

### Flow 3 — RAG Chat
```
User question → Embed → Supabase similarity search → Retrieve top-K chunks
→ Build prompt with context → Gemini answer → Save to chat_history
```

### Flow 4 — LangGraph Agent
```
Retriever Node → Analyzer Node → Gap Detector Node → Summarizer Node → Final Response
```

---

## Performance Rules

✅ ONE Gemini call per `/analyze-topic` request  
✅ Embeddings generated once and stored  
✅ Tavily responses cached in-process  
✅ Async FastAPI routes throughout  
✅ Chunked text (not raw PDFs) stored in memory  

---

## Project Structure

```
backend/
├── app/
│   ├── main.py               # FastAPI app entry point
│   ├── routes/               # HTTP endpoints
│   ├── services/             # Business logic
│   ├── agents/               # AI agent orchestration
│   ├── db/                   # Supabase client + vector store
│   ├── models/               # Pydantic schemas
│   ├── prompts/              # Gemini prompt templates
│   ├── utils/                # Helpers, chunking, logging
│   └── core/                 # Config, security, constants
├── uploads/                  # Temp PDF storage
├── requirements.txt
├── .env.example
└── README.md
```
