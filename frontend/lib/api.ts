export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export interface HealthData {
  status: string;
  documents: number;
  evaluation_dataset: boolean;
  openai_api_key_configured: boolean;
  llm_model: string;
  embedding_model: string;
}

export interface AskResponse {
  question: string;
  answer: string;
  sources: string[];
  retrieved_chunks: number;
}

export interface IndexResponse {
  message: string;
  chunks: number;
}

export interface ChunkResponse {
  chunks: string[];
  total_chunks: number;
}

export interface EmbeddingResponse {
  model: string;
  embedding_length: number;
  sample_vector: number[];
}

export interface RetrieveResponse {
  question: string;
  documents: string[];
  metadatas: Array<Record<string, any>>;
  distances: number[];
  sources: string[];
}

export interface GenerateResponse {
  question: string;
  answer: string;
}

export interface EvaluationResult {
  question: string;
  expected_answer: string;
  generated_answer: string;
  retrieved_sources: string[];
  expected_sources: string[];
  precision: number;
  recall: number;
  faithfulness: number;
  relevance: number;
  correctness: number;
  overall_score: number;
  reason: string;
}

export interface EvaluationSummary {
  questions_evaluated: number;
  precision: number;
  recall: number;
  faithfulness: number;
  relevance: number;
  correctness: number;
  overall_score: number;
}

export interface EvaluationAllResponse {
  evaluation_summary: EvaluationSummary;
  results: EvaluationResult[];
}

export interface DatasetItem {
  question: string;
  expected_answer: string;
  expected_sources: string[];
}

export interface RetrievalMetricsResponse {
  precision: number;
  recall: number;
}

export interface LLMMetricsResponse {
  faithfulness: number;
  relevance: number;
  correctness: number;
  reason: string;
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {}),
      },
    });

    if (!res.ok) {
      let errorMsg = `Server error ${res.status}`;
      try {
        const errJson = await res.json();
        errorMsg = errJson.detail || errJson.message || errorMsg;
      } catch {
        // Fall back to status text
        errorMsg = res.statusText || errorMsg;
      }
      throw new Error(errorMsg);
    }

    return (await res.json()) as T;
  } catch (err: any) {
    if (err.message && err.message.includes("Failed to fetch")) {
      throw new Error(
        `Unable to connect to backend at ${API_BASE_URL}. Ensure the FastAPI server is running.`
      );
    }
    throw err;
  }
}

export const api = {
  getHealth: () => request<HealthData>("/health"),

  indexDocuments: (force = false) =>
    request<IndexResponse>(`/index?force=${force}`, { method: "POST" }),

  askQuestion: (question: string) =>
    request<AskResponse>("/ask", {
      method: "POST",
      body: JSON.stringify({ question }),
    }),

  chunkText: (text: string, chunk_size = 500, overlap = 50) =>
    request<ChunkResponse>("/chunk", {
      method: "POST",
      body: JSON.stringify({ text, chunk_size, overlap }),
    }),

  embedText: (text: string) =>
    request<EmbeddingResponse>("/embed", {
      method: "POST",
      body: JSON.stringify({ text }),
    }),

  retrieveDocuments: (question: string, top_k = 3) =>
    request<RetrieveResponse>("/retrieve", {
      method: "POST",
      body: JSON.stringify({ question, top_k }),
    }),

  generateAnswer: (question: string, documents: string[]) =>
    request<GenerateResponse>("/generate", {
      method: "POST",
      body: JSON.stringify({ question, documents }),
    }),

  evaluateSingle: (question: string) =>
    request<EvaluationResult>("/evaluate", {
      method: "POST",
      body: JSON.stringify({ question }),
    }),

  evaluateAll: () =>
    request<EvaluationAllResponse>("/evaluate-all", { method: "POST" }),

  getDataset: () => request<DatasetItem[]>("/dataset"),

  calculateRetrievalMetrics: (
    retrieved_sources: string[],
    expected_sources: string[]
  ) =>
    request<RetrievalMetricsResponse>("/metrics/retrieval", {
      method: "POST",
      body: JSON.stringify({ retrieved_sources, expected_sources }),
    }),

  evaluateLLMMetrics: (
    question: string,
    context: string,
    answer: string,
    expected_answer: string
  ) =>
    request<LLMMetricsResponse>("/metrics/llm", {
      method: "POST",
      body: JSON.stringify({ question, context, answer, expected_answer }),
    }),

  evaluateCustom: (item: DatasetItem) =>
    request<EvaluationResult>("/evaluate-custom", {
      method: "POST",
      body: JSON.stringify(item),
    }),
};

