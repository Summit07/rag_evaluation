import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.health import router as health_router
from models.schemas import RootResponse
from routers.rag import router as rag_router
from routers.evaluation import router as evaluation_router


TAGS_METADATA = [
    {
        "name": "Health & System",
        "description": "System readiness, vector database collection status, and environment configuration checks.",
    },
    {
        "name": "RAG Pipeline",
        "description": "Document ingestion, chunking, embedding generation, vector retrieval from ChromaDB, and context-grounded LLM answer generation.",
    },
    {
        "name": "RAG Evaluation & Metrics",
        "description": "Evaluation of Retrieval & Generation quality using 5 industry-standard metrics: **Precision**, **Recall**, **Faithfulness**, **Relevance**, and **Correctness**.",
    },
]

APP_DESCRIPTION = """
## 🚀 RAG Evaluation & Benchmarking API

Welcome to the interactive Swagger interface for understanding and evaluating Retrieval-Augmented Generation (RAG) pipelines!

### 📊 The 5 Core Evaluation Metrics:
1. **Retrieval Precision**: Ratio of retrieved document sources that are actually relevant to the question.
2. **Retrieval Recall**: Ratio of ground-truth relevant document sources successfully retrieved from the vector store.
3. **Faithfulness**: Whether the generated answer is strictly grounded in the retrieved context (no hallucinations).
4. **Relevance**: Whether the generated answer directly answers the specific user question.
5. **Correctness**: Whether the generated answer aligns with the ground-truth reference answer.

---

### 💡 Quick Testing Workflow:
1. **Check Status**: Run `GET /health` to verify server & vector database status.
2. **Index Documents**: Run `POST /index` to embed and store knowledge base documents.
3. **Ask a Question**: Run `POST /ask` with `{"question": "What is Python?"}`.
4. **Evaluate Single**: Run `POST /evaluate` with `{"question": "What is Python?"}` to view all 5 metric scores.
5. **Evaluate All**: Run `POST /evaluate-all` to run the entire benchmark suite and see overall aggregate scores.
6. **Inspect Steps**: Test individual intermediate steps under `/rag/chunk`, `/rag/embed`, `/rag/retrieve`, `/rag/generate`, `/evaluation/metrics/retrieval`, and `/evaluation/metrics/llm`.
"""

app = FastAPI(
    title="RAG Evaluation & Benchmarking API",
    description=APP_DESCRIPTION,
    version="2.0.0",
    openapi_tags=TAGS_METADATA,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Enable CORS for frontend/dashboard development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================
# ROOT OVERVIEW ENDPOINT
# ============================================================

@app.get(
    "/",
    response_model=RootResponse,
    tags=["Health & System"],
    summary="Application Overview and Navigation",
    description="Returns high-level application information and links to interactive Swagger documentation."
)
def root_endpoint() -> RootResponse:
    return RootResponse(
        application="RAG Evaluation & Benchmarking System",
        docs="/docs",
        endpoints=[
            "/health",
            "/index",
            "/ask",
            "/evaluate",
            "/evaluate-all",
            "/docs"
        ]
    )


# ============================================================
# MOUNT ROUTERS
# Direct routes match original curl endpoints from notes.md:
# /health, /index, /ask, /evaluate, /evaluate-all, etc.
# ============================================================

app.include_router(health_router)
app.include_router(rag_router)
app.include_router(evaluation_router)

# Also expose versioned routes for API organization: /api/v1/...
app.include_router(health_router, prefix="/api/v1")
app.include_router(rag_router, prefix="/api/v1/rag")
app.include_router(evaluation_router, prefix="/api/v1/evaluation")


if __name__ == "__main__":
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)

