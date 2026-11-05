"use client";

import { useState } from "react";
import {
  Scissors,
  Binary,
  Search,
  Cpu,
  Layers,
  ArrowRight,
  Loader2,
  FileText,
  AlertCircle,
} from "lucide-react";
import {
  api,
  ChunkResponse,
  EmbeddingResponse,
  RetrieveResponse,
  GenerateResponse,
} from "@/lib/api";

export function PipelineInspector() {
  const [activeStep, setActiveStep] = useState<"chunk" | "embed" | "retrieve" | "generate">("chunk");

  // Step 1: Chunking
  const [chunkText, setChunkText] = useState(
    "Python is a high-level programming language. Pandas is a Python library used for data analysis. NumPy is used for numerical computing. Matplotlib is used for data visualization."
  );
  const [chunkSize, setChunkSize] = useState(100);
  const [chunkOverlap, setChunkOverlap] = useState(20);
  const [chunkResult, setChunkResult] = useState<ChunkResponse | null>(null);
  const [chunkLoading, setChunkLoading] = useState(false);
  const [chunkError, setChunkError] = useState<string | null>(null);

  // Step 2: Embedding
  const [embedText, setEmbedText] = useState("What is Python?");
  const [embedResult, setEmbedResult] = useState<EmbeddingResponse | null>(null);
  const [embedLoading, setEmbedLoading] = useState(false);
  const [embedError, setEmbedError] = useState<string | null>(null);

  // Step 3: Retrieval
  const [retrieveQuery, setRetrieveQuery] = useState("What is Python?");
  const [topK, setTopK] = useState(3);
  const [retrieveResult, setRetrieveResult] = useState<RetrieveResponse | null>(null);
  const [retrieveLoading, setRetrieveLoading] = useState(false);
  const [retrieveError, setRetrieveError] = useState<string | null>(null);

  // Step 4: Generation
  const [genQuestion, setGenQuestion] = useState("What is Python?");
  const [genContext, setGenContext] = useState(
    "Python is a high-level programming language commonly used for web development and artificial intelligence."
  );
  const [genResult, setGenResult] = useState<GenerateResponse | null>(null);
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const handleChunk = async () => {
    if (!chunkText.trim()) return;
    setChunkLoading(true);
    setChunkError(null);
    try {
      const res = await api.chunkText(chunkText, chunkSize, chunkOverlap);
      setChunkResult(res);
    } catch (err: any) {
      setChunkError(err.message || "Chunking failed");
      setChunkResult(null);
    } finally {
      setChunkLoading(false);
    }
  };

  const handleEmbed = async () => {
    if (!embedText.trim()) return;
    setEmbedLoading(true);
    setEmbedError(null);
    try {
      const res = await api.embedText(embedText);
      setEmbedResult(res);
    } catch (err: any) {
      setEmbedError(err.message || "Embedding failed");
      setEmbedResult(null);
    } finally {
      setEmbedLoading(false);
    }
  };

  const handleRetrieve = async () => {
    if (!retrieveQuery.trim()) return;
    setRetrieveLoading(true);
    setRetrieveError(null);
    try {
      const res = await api.retrieveDocuments(retrieveQuery, topK);
      setRetrieveResult(res);
    } catch (err: any) {
      setRetrieveError(err.message || "Retrieval failed");
      setRetrieveResult(null);
    } finally {
      setRetrieveLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!genQuestion.trim() || !genContext.trim()) return;
    setGenLoading(true);
    setGenError(null);
    try {
      const res = await api.generateAnswer(genQuestion, [genContext]);
      setGenResult(res);
    } catch (err: any) {
      setGenError(err.message || "Generation failed");
      setGenResult(null);
    } finally {
      setGenLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 mb-2">
            <Layers className="w-3.5 h-3.5" />
            Under-The-Hood Inspection
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            RAG Pipeline Step Inspector
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Interact with each stage independently to understand text chunking, vector embedding, ChromaDB search, and LLM synthesis.
          </p>
        </div>

        {/* Step Selector Buttons */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-1.5 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium">
          <button
            onClick={() => setActiveStep("chunk")}
            className={`px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeStep === "chunk"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>1. Chunk</span>
          </button>
          <button
            onClick={() => setActiveStep("embed")}
            className={`px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeStep === "embed"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Binary className="w-3.5 h-3.5" />
            <span>2. Embed</span>
          </button>
          <button
            onClick={() => setActiveStep("retrieve")}
            className={`px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeStep === "retrieve"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>3. Retrieve</span>
          </button>
          <button
            onClick={() => setActiveStep("generate")}
            className={`px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeStep === "generate"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>4. Generate</span>
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* STAGE 1: TEXT CHUNKING */}
      {/* ============================================================ */}
      {activeStep === "chunk" && (
        <div className="glass-panel p-6 rounded-3xl space-y-5 animate-in fade-in-50 duration-200">
          <div className="flex items-center gap-2">
            <Scissors className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-lg">POST /chunk</h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Normalizes whitespace and slides a window of size <code>chunk_size</code> with <code>overlap</code> across the input text.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Sample Text to Chunk:
            </label>
            <textarea
              rows={4}
              value={chunkText}
              onChange={(e) => setChunkText(e.target.value)}
              className="w-full p-3 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Chunk Size (chars): <span className="text-indigo-500 font-bold">{chunkSize}</span>
              </label>
              <input
                type="range"
                min="50"
                max="1000"
                step="25"
                value={chunkSize}
                onChange={(e) => setChunkSize(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Overlap (chars): <span className="text-indigo-500 font-bold">{chunkOverlap}</span>
              </label>
              <input
                type="range"
                min="0"
                max="200"
                step="10"
                value={chunkOverlap}
                onChange={(e) => setChunkOverlap(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
          </div>

          <button
            onClick={handleChunk}
            disabled={chunkLoading}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            {chunkLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Scissors className="w-3.5 h-3.5" />}
            <span>Execute Chunking</span>
          </button>

          {chunkError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs">
              {chunkError}
            </div>
          )}

          {chunkResult && (
            <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Generated Chunks ({chunkResult.total_chunks}):
              </span>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {chunkResult.chunks.map((chunk, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs flex items-start gap-3"
                  >
                    <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500 font-mono font-bold text-[10px]">
                      #{i} ({chunk.length}c)
                    </span>
                    <p className="text-slate-800 dark:text-slate-200">{chunk}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* STAGE 2: VECTOR EMBEDDINGS */}
      {/* ============================================================ */}
      {activeStep === "embed" && (
        <div className="glass-panel p-6 rounded-3xl space-y-5 animate-in fade-in-50 duration-200">
          <div className="flex items-center gap-2">
            <Binary className="w-5 h-5 text-purple-500" />
            <h3 className="font-bold text-lg">POST /embed</h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Converts text into high-dimensional vector representations using OpenAI embedding model.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Input Text:
            </label>
            <input
              type="text"
              value={embedText}
              onChange={(e) => setEmbedText(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            />
          </div>

          <button
            onClick={handleEmbed}
            disabled={embedLoading}
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            {embedLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Binary className="w-3.5 h-3.5" />}
            <span>Generate Embedding</span>
          </button>

          {embedError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs">
              {embedError}
            </div>
          )}

          {embedResult && (
            <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-purple-600 dark:text-purple-400">
                  Model: {embedResult.model}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-700 dark:text-purple-300 font-mono">
                  {embedResult.embedding_length} Dimensions
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-300">
                Sample preview (first 5 floats):
              </p>
              <pre className="p-3 rounded-xl bg-slate-950 text-purple-300 font-mono text-[11px] overflow-x-auto">
                {JSON.stringify(embedResult.sample_vector, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* STAGE 3: VECTOR RETRIEVAL */}
      {/* ============================================================ */}
      {activeStep === "retrieve" && (
        <div className="glass-panel p-6 rounded-3xl space-y-5 animate-in fade-in-50 duration-200">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-cyan-500" />
            <h3 className="font-bold text-lg">POST /retrieve</h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Embeds the query and queries ChromaDB vector store for top_k nearest neighbors with cosine/l2 distances.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Question to Retrieve Context for:
              </label>
              <input
                type="text"
                value={retrieveQuery}
                onChange={(e) => setRetrieveQuery(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Top K Chunks:
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
            </div>
          </div>

          <button
            onClick={handleRetrieve}
            disabled={retrieveLoading}
            className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            {retrieveLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            <span>Query ChromaDB</span>
          </button>

          {retrieveError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs">
              {retrieveError}
            </div>
          )}

          {retrieveResult && (
            <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  Retrieved Chunks ({retrieveResult.documents.length}):
                </span>
                <span className="text-slate-500">
                  Sources: {retrieveResult.sources.join(", ") || "None"}
                </span>
              </div>

              <div className="space-y-3">
                {retrieveResult.documents.map((doc, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-mono font-bold text-[10px]">
                        Rank #{i + 1} · Source: {retrieveResult.metadatas[i]?.filename || "N/A"}
                      </span>
                      {retrieveResult.distances[i] !== undefined && (
                        <span className="font-mono text-slate-400 text-[11px]">
                          Distance: {retrieveResult.distances[i].toFixed(4)}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 leading-relaxed pt-1">
                      {doc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* STAGE 4: CONTEXT GENERATION */}
      {/* ============================================================ */}
      {activeStep === "generate" && (
        <div className="glass-panel p-6 rounded-3xl space-y-5 animate-in fade-in-50 duration-200">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-pink-500" />
            <h3 className="font-bold text-lg">POST /generate</h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Feeds explicitly supplied context documents to the LLM assistant to generate a grounded answer without retrieving.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Question:
              </label>
              <input
                type="text"
                value={genQuestion}
                onChange={(e) => setGenQuestion(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Context Documents:
              </label>
              <textarea
                rows={3}
                value={genContext}
                onChange={(e) => setGenContext(e.target.value)}
                className="w-full p-3 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/50"
              />
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={genLoading}
            className="px-6 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            {genLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Cpu className="w-3.5 h-3.5" />}
            <span>Generate from Context</span>
          </button>

          {genError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs">
              {genError}
            </div>
          )}

          {genResult && (
            <div className="p-5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <span className="font-bold text-pink-500 uppercase tracking-wider block">
                Synthesized Answer:
              </span>
              <p className="text-slate-800 dark:text-slate-200 text-sm leading-relaxed">
                {genResult.answer}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

