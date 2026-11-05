from typing import List
from fastapi import APIRouter
from models.schemas import (
    QuestionRequest,
    EvaluationResult,
    EvaluationAllResponse,
    EvaluationDatasetItem,
    RetrievalMetricsRequest,
    RetrievalMetricsResponse,
    LLMEvaluationRequest,
    LLMEvaluationResponse,
)
from services.evaluation_service import (
    evaluate_single_by_question,
    evaluate_all_questions,
    load_evaluation_dataset,
    calculate_precision,
    calculate_recall,
    evaluate_with_llm,
    evaluate_question,
)

router = APIRouter(tags=["RAG Evaluation & Metrics"])


@router.post(
    "/evaluate",
    response_model=EvaluationResult,
    summary="Evaluate Single Question",
    description="Finds the question in `evaluation.json`, runs vector retrieval and generation, computes Precision, Recall, Faithfulness, Relevance, Correctness, and the Overall score."
)
def evaluate_single_endpoint(request: QuestionRequest) -> EvaluationResult:
    result = evaluate_single_by_question(request.question)
    return EvaluationResult(**result)


@router.post(
    "/evaluate-all",
    response_model=EvaluationAllResponse,
    summary="Evaluate Complete Benchmark Dataset",
    description="Evaluates all questions defined in `evaluation.json`. Computes average Precision, Recall, Faithfulness, Relevance, Correctness, and returns a comprehensive benchmark summary."
)
def evaluate_all_endpoint() -> EvaluationAllResponse:
    result = evaluate_all_questions()
    return EvaluationAllResponse(**result)


@router.get(
    "/dataset",
    response_model=List[EvaluationDatasetItem],
    summary="View Evaluation Benchmark Dataset",
    description="Inspect the ground-truth benchmark questions, expected answers, and expected source files loaded from `data/evaluation.json`."
)
def get_dataset_endpoint() -> List[EvaluationDatasetItem]:
    dataset = load_evaluation_dataset()
    return [EvaluationDatasetItem(**item) for item in dataset]


# ============================================================
# STEP-BY-STEP METRICS INSPECTION ENDPOINTS
# Useful for Swagger users to understand each evaluation metric
# ============================================================

@router.post(
    "/metrics/retrieval",
    response_model=RetrievalMetricsResponse,
    summary="Metric Step 1: Retrieval Precision & Recall",
    description="Compute retrieval Precision (relevant retrieved / total retrieved) and Recall (relevant retrieved / total expected) given retrieved vs ground truth sources."
)
def retrieval_metrics_endpoint(request: RetrievalMetricsRequest) -> RetrievalMetricsResponse:
    prec = calculate_precision(request.retrieved_sources, request.expected_sources)
    rec = calculate_recall(request.retrieved_sources, request.expected_sources)
    return RetrievalMetricsResponse(
        precision=round(prec, 2),
        recall=round(rec, 2)
    )


@router.post(
    "/metrics/llm",
    response_model=LLMEvaluationResponse,
    summary="Metric Step 2: LLM Judge (Faithfulness, Relevance, Correctness)",
    description="Run the LLM evaluator directly on question, context, answer, and expected answer to inspect Faithfulness, Relevance, and Correctness scores with reasoning."
)
def llm_metrics_endpoint(request: LLMEvaluationRequest) -> LLMEvaluationResponse:
    scores = evaluate_with_llm(
        question=request.question,
        context=request.context,
        answer=request.answer,
        expected_answer=request.expected_answer
    )
    return LLMEvaluationResponse(
        faithfulness=scores["faithfulness"],
        relevance=scores["relevance"],
        correctness=scores["correctness"],
        reason=scores.get("reason", "")
    )


@router.post(
    "/evaluate-custom",
    response_model=EvaluationResult,
    summary="Evaluate Custom Question (Ad-hoc)",
    description="Run the complete RAG evaluation on any arbitrary question, expected answer, and expected sources without adding it to `evaluation.json`."
)
def evaluate_custom_endpoint(item: EvaluationDatasetItem) -> EvaluationResult:
    result = evaluate_question(
        question=item.question,
        expected_answer=item.expected_answer,
        expected_sources=item.expected_sources
    )
    return EvaluationResult(**result)

