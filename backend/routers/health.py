from fastapi import APIRouter
from models.schemas import HealthResponse
from services.chroma_service import get_collection_count
from config import EVALUATION_FILE, OPENAI_API_KEY, LLM_MODEL, EMBEDDING_MODEL

router = APIRouter(tags=["Health & System"])


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Health and System Status Check",
    description="Check the server status, number of indexed document chunks in ChromaDB, presence of evaluation dataset, and API configuration."
)
def health_check() -> HealthResponse:
    """Return system readiness and dataset / database metrics."""
    return HealthResponse(
        status="running",
        documents=get_collection_count(),
        evaluation_dataset=EVALUATION_FILE.exists(),
        openai_api_key_configured=bool(OPENAI_API_KEY),
        llm_model=LLM_MODEL,
        embedding_model=EMBEDDING_MODEL
    )

