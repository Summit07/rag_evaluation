from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field


# ============================================================
# CORE / GENERAL SCHEMAS
# ============================================================

class RootResponse(BaseModel):
    application: str = Field(..., description="Application name")
    docs: str = Field(..., description="Link to Swagger interactive documentation")
    endpoints: List[str] = Field(..., description="List of primary available endpoints")

    model_config = {
        "json_schema_extra": {
            "example": {
                "application": "RAG Evaluation Application",
                "docs": "/docs",
                "endpoints": ["/health", "/index", "/ask", "/evaluate", "/evaluate-all"]
            }
        }
    }


class HealthResponse(BaseModel):
    status: str = Field(..., description="Health status of the API server")
    documents: int = Field(..., description="Number of document chunks currently in vector database")
    evaluation_dataset: bool = Field(..., description="True if evaluation.json file exists")
    openai_api_key_configured: bool = Field(..., description="True if OPENAI_API_KEY is found")
    llm_model: str = Field(..., description="Configured LLM model for generation and evaluation")
    embedding_model: str = Field(..., description="Configured embedding model")

    model_config = {
        "json_schema_extra": {
            "example": {
                "status": "running",
                "documents": 5,
                "evaluation_dataset": True,
                "openai_api_key_configured": True,
                "llm_model": "gpt-5.6-luna",
                "embedding_model": "text-embedding-3-small"
            }
        }
    }


# ============================================================
# RAG PIPELINE SCHEMAS
# ============================================================

class QuestionRequest(BaseModel):
    question: str = Field(..., description="Question to ask or evaluate in the RAG system", example="What is Python?")

    model_config = {
        "json_schema_extra": {
            "example": {
                "question": "What is Python?"
            }
        }
    }


class ChunkRequest(BaseModel):
    text: str = Field(..., description="Text content to split into overlapping chunks")
    chunk_size: int = Field(default=500, description="Maximum characters per chunk", ge=50, le=5000)
    overlap: int = Field(default=50, description="Overlapping characters between adjacent chunks", ge=0, le=1000)

    model_config = {
        "json_schema_extra": {
            "example": {
                "text": "Python is a high-level programming language. Pandas is a Python library used for data analysis. NumPy is a Python library used for numerical computing.",
                "chunk_size": 100,
                "overlap": 20
            }
        }
    }


class ChunkResponse(BaseModel):
    chunks: List[str] = Field(..., description="Generated text chunks")
    total_chunks: int = Field(..., description="Total number of chunks generated")


class EmbeddingRequest(BaseModel):
    text: str = Field(..., description="Text string to generate embedding vector for")

    model_config = {
        "json_schema_extra": {
            "example": {
                "text": "What is Python?"
            }
        }
    }


class EmbeddingResponse(BaseModel):
    model: str = Field(..., description="Embedding model name used")
    embedding_length: int = Field(..., description="Vector dimensionality (e.g. 1536)")
    sample_vector: List[float] = Field(..., description="First 5 values of the embedding vector preview")


class RetrieveRequest(BaseModel):
    question: str = Field(..., description="Query text to search in ChromaDB vector store", example="What is Python?")
    top_k: int = Field(default=3, description="Number of nearest chunks to retrieve", ge=1, le=20)

    model_config = {
        "json_schema_extra": {
            "example": {
                "question": "What is Python?",
                "top_k": 3
            }
        }
    }


class RetrieveResponse(BaseModel):
    question: str = Field(..., description="Query question")
    documents: List[str] = Field(..., description="Retrieved chunk texts ordered by similarity")
    metadatas: List[Dict[str, Any]] = Field(..., description="Metadata dictionaries associated with chunks")
    distances: List[float] = Field(..., description="Vector distance scores from nearest to furthest")
    sources: List[str] = Field(..., description="Unique source file names for the retrieved chunks")


class GenerateRequest(BaseModel):
    question: str = Field(..., description="User query question")
    documents: List[str] = Field(..., description="Retrieved context chunks to feed to the LLM")

    model_config = {
        "json_schema_extra": {
            "example": {
                "question": "What is Python?",
                "documents": [
                    "Python is a high-level programming language.",
                    "Python is commonly used for web development and data science."
                ]
            }
        }
    }


class GenerateResponse(BaseModel):
    question: str = Field(..., description="User query question")
    answer: str = Field(..., description="Generated answer synthesized strictly from context")


class AskResponse(BaseModel):
    question: str = Field(..., description="The user's submitted question")
    answer: str = Field(..., description="Generated answer from retrieved context")
    sources: List[str] = Field(..., description="List of source file names that contributed to the context")
    retrieved_chunks: int = Field(..., description="Total number of chunks retrieved")

    model_config = {
        "json_schema_extra": {
            "example": {
                "question": "What is Python?",
                "answer": "Python is a high-level programming language commonly used for web development, data science, machine learning, artificial intelligence, and automation.",
                "sources": ["python.txt"],
                "retrieved_chunks": 3
            }
        }
    }


class IndexResponse(BaseModel):
    message: str = Field(..., description="Status message of the indexing operation")
    chunks: int = Field(..., description="Total chunks currently stored in vector database")

    model_config = {
        "json_schema_extra": {
            "example": {
                "message": "Documents indexed successfully.",
                "chunks": 4
            }
        }
    }


# ============================================================
# EVALUATION SCHEMAS
# ============================================================

class RetrievalMetricsRequest(BaseModel):
    retrieved_sources: List[str] = Field(..., description="Source documents retrieved by the vector search")
    expected_sources: List[str] = Field(..., description="Ground truth source documents expected for this question")

    model_config = {
        "json_schema_extra": {
            "example": {
                "retrieved_sources": ["python.txt"],
                "expected_sources": ["python.txt"]
            }
        }
    }


class RetrievalMetricsResponse(BaseModel):
    precision: float = Field(..., description="Fraction of retrieved documents that are relevant (0.0 to 1.0)")
    recall: float = Field(..., description="Fraction of expected relevant documents that were retrieved (0.0 to 1.0)")


class LLMEvaluationRequest(BaseModel):
    question: str = Field(..., description="Original user question")
    context: str = Field(..., description="Context supplied to the generator LLM")
    answer: str = Field(..., description="RAG generated answer to evaluate")
    expected_answer: str = Field(..., description="Ground truth reference answer")

    model_config = {
        "json_schema_extra": {
            "example": {
                "question": "What is Python?",
                "context": "Python is a high-level programming language.",
                "answer": "Python is a high-level programming language.",
                "expected_answer": "Python is a high-level programming language."
            }
        }
    }


class LLMEvaluationResponse(BaseModel):
    faithfulness: float = Field(..., description="Is the generated answer supported by retrieved context? (0.0 to 1.0)")
    relevance: float = Field(..., description="Does the generated answer directly address the question? (0.0 to 1.0)")
    correctness: float = Field(..., description="Is the generated answer consistent with expected ground truth? (0.0 to 1.0)")
    reason: str = Field(..., description="Explanation provided by the LLM evaluator")

    model_config = {
        "json_schema_extra": {
            "example": {
                "faithfulness": 1.0,
                "relevance": 1.0,
                "correctness": 1.0,
                "reason": "The generated answer precisely matches the ground truth and is fully supported by the retrieved context."
            }
        }
    }


class EvaluationResult(BaseModel):
    question: str = Field(..., description="Evaluated query question")
    expected_answer: str = Field(..., description="Ground truth expected answer")
    generated_answer: str = Field(..., description="Answer generated by the RAG pipeline")
    retrieved_sources: List[str] = Field(..., description="Sources retrieved by ChromaDB query")
    expected_sources: List[str] = Field(..., description="Ground truth expected sources")
    precision: float = Field(..., description="Retrieval Precision score (0.0 - 1.0)")
    recall: float = Field(..., description="Retrieval Recall score (0.0 - 1.0)")
    faithfulness: float = Field(..., description="LLM judge Faithfulness score (0.0 - 1.0)")
    relevance: float = Field(..., description="LLM judge Relevance score (0.0 - 1.0)")
    correctness: float = Field(..., description="LLM judge Correctness score (0.0 - 1.0)")
    overall_score: float = Field(..., description="Average of Precision, Recall, Faithfulness, Relevance, and Correctness")
    reason: str = Field(..., description="Evaluator explanation")

    model_config = {
        "json_schema_extra": {
            "example": {
                "question": "What is Python?",
                "expected_answer": "Python is a high-level programming language.",
                "generated_answer": "Python is a high-level programming language.",
                "retrieved_sources": ["python.txt"],
                "expected_sources": ["python.txt"],
                "precision": 1.0,
                "recall": 1.0,
                "faithfulness": 1.0,
                "relevance": 1.0,
                "correctness": 1.0,
                "overall_score": 1.0,
                "reason": "Answer matches ground truth perfectly and is grounded in context."
            }
        }
    }


class EvaluationSummary(BaseModel):
    questions_evaluated: int = Field(..., description="Number of questions in dataset evaluated")
    precision: float = Field(..., description="Mean precision across all evaluated questions")
    recall: float = Field(..., description="Mean recall across all evaluated questions")
    faithfulness: float = Field(..., description="Mean faithfulness across all evaluated questions")
    relevance: float = Field(..., description="Mean relevance across all evaluated questions")
    correctness: float = Field(..., description="Mean correctness across all evaluated questions")
    overall_score: float = Field(..., description="Mean overall benchmark score")


class EvaluationAllResponse(BaseModel):
    evaluation_summary: EvaluationSummary = Field(..., description="Aggregated metric averages for the test benchmark")
    results: List[EvaluationResult] = Field(..., description="Detailed individual evaluation result for each question")


class EvaluationDatasetItem(BaseModel):
    question: str = Field(..., description="Benchmark question")
    expected_answer: str = Field(..., description="Reference answer")
    expected_sources: List[str] = Field(..., description="Expected source document filenames")

