import json
from typing import List, Dict, Any, Tuple
from fastapi import HTTPException

from config import EVALUATION_FILE
from services.rag_service import retrieve, generate_answer
from services.openai_service import evaluate_with_llm_judge


def calculate_precision(
    retrieved_sources: List[str],
    expected_sources: List[str]
) -> float:
    """
    Calculate Precision of retrieval:
    Precision = (Number of relevant retrieved sources) / (Total number of retrieved sources)
    """
    if not retrieved_sources:
        return 0.0

    relevant = sum(1 for source in retrieved_sources if source in expected_sources)
    return relevant / len(retrieved_sources)


def calculate_recall(
    retrieved_sources: List[str],
    expected_sources: List[str]
) -> float:
    """
    Calculate Recall of retrieval:
    Recall = (Number of relevant retrieved sources) / (Total number of expected sources)
    """
    if not expected_sources:
        return 0.0

    relevant = sum(1 for source in expected_sources if source in retrieved_sources)
    return relevant / len(expected_sources)


def evaluate_with_llm(
    question: str,
    context: str,
    answer: str,
    expected_answer: str
) -> Dict[str, Any]:
    """
    Use LLM as a judge to evaluate Faithfulness, Relevance, and Correctness.
    """
    evaluation_prompt = f"""
Evaluate the following RAG response.

QUESTION:
{question}

RETRIEVED CONTEXT:
{context}

GENERATED ANSWER:
{answer}

EXPECTED ANSWER:
{expected_answer}

Evaluate these three things:

1. FAITHFULNESS

Is the generated answer supported by
the retrieved context?

2. RELEVANCE

Does the generated answer directly
answer the question?

3. CORRECTNESS

Is the generated answer consistent
with the expected answer?

Give each score from 0 to 1.

Return ONLY valid JSON:

{{
    "faithfulness": 0.0,
    "relevance": 0.0,
    "correctness": 0.0,
    "reason": "short explanation"
}}
""".strip()

    return evaluate_with_llm_judge(evaluation_prompt)


def evaluate_question(
    question: str,
    expected_answer: str,
    expected_sources: List[str]
) -> Dict[str, Any]:
    """
    Run full single evaluation: retrieval, generation, retrieval metrics,
    and LLM judge metrics (Faithfulness, Relevance, Correctness).
    """
    documents, metadatas, distances = retrieve(question)

    retrieved_sources: List[str] = []
    for metadata in metadatas:
        filename = metadata.get("filename")
        if filename and filename not in retrieved_sources:
            retrieved_sources.append(filename)

    context = "\n\n".join(documents)
    answer = generate_answer(question, documents)

    precision = calculate_precision(retrieved_sources, expected_sources)
    recall = calculate_recall(retrieved_sources, expected_sources)

    llm_scores = evaluate_with_llm(
        question=question,
        context=context,
        answer=answer,
        expected_answer=expected_answer
    )

    overall = (
        precision
        + recall
        + llm_scores["faithfulness"]
        + llm_scores["relevance"]
        + llm_scores["correctness"]
    ) / 5

    return {
        "question": question,
        "expected_answer": expected_answer,
        "generated_answer": answer,
        "retrieved_sources": retrieved_sources,
        "expected_sources": expected_sources,
        "precision": round(precision, 2),
        "recall": round(recall, 2),
        "faithfulness": round(float(llm_scores["faithfulness"]), 2),
        "relevance": round(float(llm_scores["relevance"]), 2),
        "correctness": round(float(llm_scores["correctness"]), 2),
        "overall_score": round(overall, 2),
        "reason": llm_scores.get("reason", "")
    }


def load_evaluation_dataset() -> List[Dict[str, Any]]:
    """Load benchmark dataset from evaluation.json."""
    if not EVALUATION_FILE.exists():
        raise HTTPException(
            status_code=404,
            detail="evaluation.json not found in data directory."
        )

    try:
        content = EVALUATION_FILE.read_text(encoding="utf-8")
        return json.loads(content)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error reading evaluation.json: {str(e)}"
        )


def evaluate_single_by_question(question: str) -> Dict[str, Any]:
    """Find question in evaluation.json and evaluate it."""
    dataset = load_evaluation_dataset()
    normalized_q = question.lower().strip()

    for item in dataset:
        if item.get("question", "").lower().strip() == normalized_q:
            return evaluate_question(
                question=item["question"],
                expected_answer=item["expected_answer"],
                expected_sources=item["expected_sources"]
            )

    raise HTTPException(
        status_code=404,
        detail="Question not found in evaluation dataset."
    )


def evaluate_all_questions() -> Dict[str, Any]:
    """Evaluate every question in evaluation.json and return summary benchmarks."""
    dataset = load_evaluation_dataset()

    results = []
    for item in dataset:
        result = evaluate_question(
            question=item["question"],
            expected_answer=item["expected_answer"],
            expected_sources=item["expected_sources"]
        )
        results.append(result)

    if not results:
        raise HTTPException(
            status_code=400,
            detail="Evaluation dataset is empty."
        )

    count = len(results)
    avg_precision = sum(r["precision"] for r in results) / count
    avg_recall = sum(r["recall"] for r in results) / count
    avg_faithfulness = sum(r["faithfulness"] for r in results) / count
    avg_relevance = sum(r["relevance"] for r in results) / count
    avg_correctness = sum(r["correctness"] for r in results) / count
    overall = (avg_precision + avg_recall + avg_faithfulness + avg_relevance + avg_correctness) / 5

    return {
        "evaluation_summary": {
            "questions_evaluated": count,
            "precision": round(avg_precision, 2),
            "recall": round(avg_recall, 2),
            "faithfulness": round(avg_faithfulness, 2),
            "relevance": round(avg_relevance, 2),
            "correctness": round(avg_correctness, 2),
            "overall_score": round(overall, 2),
        },
        "results": results
    }

