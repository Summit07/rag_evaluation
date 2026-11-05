# RAG Evaluation Backend

A systematic, modular FastAPI backend for running and evaluating Retrieval-Augmented Generation (RAG) pipelines.

## Project Structure

```
backend/
├── __init__.py
├── main.py                     # FastAPI application entrypoint with Swagger metadata & CORS
├── config.py                   # Centralized configuration & environment loader
├── models/
│   ├── __init__.py
│   └── schemas.py              # Pydantic schemas for requests, responses & Swagger examples
├── services/
│   ├── __init__.py
│   ├── openai_service.py       # OpenAI client for embeddings, generation, and LLM judge
│   ├── chroma_service.py       # ChromaDB persistence, collection & vector search
│   ├── rag_service.py          # Chunking, indexing, retrieval, and generation logic
│   └── evaluation_service.py   # Precision, Recall, Faithfulness, Relevance, Correctness
└── routers/
    ├── __init__.py
    ├── health.py               # /health status check
    ├── rag.py                  # /index, /ask, and step-by-step /chunk, /embed, /retrieve, /generate
    └── evaluation.py           # /evaluate, /evaluate-all, /dataset, /metrics
```

## How to Run

1. Make sure dependencies are installed:
   ```bash
   pip install -r requirements.txt
   ```

2. Set your `OPENAI_API_KEY` in `.env`:
   ```bash
   cp .env.example .env
   # Edit .env with your OpenAI API key
   ```

3. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```
   Or run directly:
   ```bash
   python -m main
   ```

4. Open Swagger UI in your browser:
   **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)**

---

## Interactive Swagger Endpoints

### 🩺 Health & System
- `GET /health` – Check server readiness, ChromaDB document count, dataset status, and API key configuration.
- `GET /` – Root navigation overview.

### 📚 RAG Pipeline
- `POST /index` – Chunk text files from `data/documents`, generate embeddings, and populate ChromaDB.
- `POST /ask` – Full End-to-End RAG query (retrieval + generation).
- `POST /chunk` – Inspect how text gets split into overlapping chunks.
- `POST /embed` – Inspect embedding vector generation and vector dimensions.
- `POST /retrieve` – Inspect raw ChromaDB nearest-neighbor retrieval with similarity distance scores.
- `POST /generate` – Test LLM generation using supplied context chunks directly.

### 📊 RAG Evaluation & Metrics
- `POST /evaluate` – Evaluate a single question from `data/evaluation.json` (returns all 5 metrics + explanation).
- `POST /evaluate-all` – Run the full benchmark suite across all questions in `data/evaluation.json`.
- `GET /dataset` – Inspect the ground-truth benchmark questions, reference answers, and expected sources.
- `POST /metrics/retrieval` – Step-by-step testing of Precision and Recall formulas.
- `POST /metrics/llm` – Step-by-step testing of the LLM Judge for Faithfulness, Relevance, and Correctness.
- `POST /evaluate-custom` – Run the complete evaluation on any custom ad-hoc question.

