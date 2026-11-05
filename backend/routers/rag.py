from fastapi import APIRouter, Query
from models.schemas import (
    QuestionRequest,
    AskResponse,
    IndexResponse,
    ChunkRequest,
    ChunkResponse,
    EmbeddingRequest,
    EmbeddingResponse,
    RetrieveRequest,
    RetrieveResponse,
    GenerateRequest,
    GenerateResponse,
)
from services.rag_service import (
    chunk_text,
    index_documents,
    retrieve,
    generate_answer,
    ask_rag,
)
from services.openai_service import create_embedding
from config import EMBEDDING_MODEL

router = APIRouter(tags=["RAG Pipeline"])


@router.post(
    "/index",
    response_model=IndexResponse,
    summary="Index Knowledge Base Documents",
    description="Reads all text files from `data/documents`, chunks them, generates OpenAI embeddings, and stores them in ChromaDB vector database."
)
def index_endpoint(
    force: bool = Query(default=False, description="Force re-indexing even if collection already has documents")
) -> IndexResponse:
    total_chunks = index_documents(force=force)
    return IndexResponse(
        message="Documents indexed successfully.",
        chunks=total_chunks
    )


@router.post(
    "/ask",
    response_model=AskResponse,
    summary="Ask Question (End-to-End RAG)",
    description="Runs the full RAG pipeline: retrieves top matching chunks from ChromaDB, constructs grounded prompt, and calls LLM to generate an accurate answer."
)
def ask_endpoint(request: QuestionRequest) -> AskResponse:
    result = ask_rag(request.question)
    return AskResponse(**result)


# ============================================================
# STEP-BY-STEP RAG INSPECTION ENDPOINTS
# Useful for Swagger users to understand each stage of RAG
# ============================================================

@router.post(
    "/chunk",
    response_model=ChunkResponse,
    summary="Step 1: Inspect Text Chunking",
    description="Inspect how raw text is preprocessed and divided into overlapping chunks according to chunk_size and overlap parameters."
)
def chunk_endpoint(request: ChunkRequest) -> ChunkResponse:
    chunks = chunk_text(
        text=request.text,
        chunk_size=request.chunk_size,
        overlap=request.overlap
    )
    return ChunkResponse(
        chunks=chunks,
        total_chunks=len(chunks)
    )


@router.post(
    "/embed",
    response_model=EmbeddingResponse,
    summary="Step 2: Inspect Embedding Generation",
    description="Generate vector embeddings for input text using OpenAI embedding model and inspect the vector dimension."
)
def embed_endpoint(request: EmbeddingRequest) -> EmbeddingResponse:
    vector = create_embedding(request.text)
    return EmbeddingResponse(
        model=EMBEDDING_MODEL,
        embedding_length=len(vector),
        sample_vector=vector[:5]
    )


@router.post(
    "/retrieve",
    response_model=RetrieveResponse,
    summary="Step 3: Inspect Vector Retrieval",
    description="Query ChromaDB vector store directly for a given question and inspect retrieved chunks, metadata, and distance metrics."
)
def retrieve_endpoint(request: RetrieveRequest) -> RetrieveResponse:
    documents, metadatas, distances = retrieve(
        question=request.question,
        top_k=request.top_k
    )

    sources = []
    for meta in metadatas:
        name = meta.get("filename")
        if name and name not in sources:
            sources.append(name)

    return RetrieveResponse(
        question=request.question,
        documents=documents,
        metadatas=metadatas,
        distances=distances,
        sources=sources
    )


@router.post(
    "/generate",
    response_model=GenerateResponse,
    summary="Step 4: Inspect LLM Generation from Context",
    description="Provide explicit context documents and a question to test the grounded generation prompt directly."
)
def generate_endpoint(request: GenerateRequest) -> GenerateResponse:
    answer = generate_answer(
        question=request.question,
        documents=request.documents
    )
    return GenerateResponse(
        question=request.question,
        answer=answer
    )

