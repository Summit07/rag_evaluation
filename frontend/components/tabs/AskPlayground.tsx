"use client";

import { useState } from "react";
import {
  Send,
  Sparkles,
  FileText,
  Layers,
  Copy,
  Check,
  ArrowRight,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { api, AskResponse } from "@/lib/api";

const PRESET_QUESTIONS = [
  "What is Python?",
  "What is Pandas?",
  "What is NumPy?",
  "What is Matplotlib?",
  "What is Kubernetes?",
];

interface AskPlaygroundProps {
  onSwitchToEval?: (question: string) => void;
}

export function AskPlayground({ onSwitchToEval }: AskPlaygroundProps) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [responseTime, setResponseTime] = useState<number | null>(null);

  const handleAsk = async (queryText?: string) => {
    const q = (queryText || question).trim();
    if (!q) return;

    if (queryText) setQuestion(queryText);
    setLoading(true);
    setError(null);
    const start = performance.now();

    try {
      const data = await api.askQuestion(q);
      setResult(data);
      setResponseTime(Math.round(performance.now() - start));
    } catch (err: any) {
      setError(err.message || "Failed to generate answer.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result?.answer) return;
    navigator.clipboard.writeText(result.answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl relative overflow-hidden">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            End-to-End RAG Querying
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ask Questions Against Your Knowledge Base
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-2">
            ChromaDB retrieves the top context chunks, which are then passed to the LLM to synthesize a grounded answer strictly without hallucination.
          </p>
        </div>

        {/* Ambient decorative blur */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* Query Input Card */}
      <div className="glass-panel p-5 sm:p-6 rounded-3xl space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="relative"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question (e.g. What is Python?)..."
            className="w-full px-5 py-4 pr-32 rounded-2xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-inner text-base"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="absolute right-2 top-2 bottom-2 px-5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium text-sm flex items-center gap-2 shadow-md hover:shadow-indigo-500/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Thinking...</span>
              </>
            ) : (
              <>
                <span>Ask</span>
                <Send className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Suggested Queries */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
            Try:
          </span>
          {PRESET_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => handleAsk(q)}
              disabled={loading}
              className="text-xs px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">Query Execution Failed</p>
            <p className="mt-0.5 opacity-90">{error}</p>
          </div>
        </div>
      )}

      {/* Result Card */}
      {result && (
        <div className="glass-panel p-6 rounded-3xl space-y-5 animate-in fade-in-50 duration-300">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Generated Answer
              </h3>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              {responseTime !== null && (
                <span>Latency: <strong className="text-slate-700 dark:text-slate-300">{responseTime}ms</strong></span>
              )}
              <span>
                Retrieved Chunks:{" "}
                <strong className="text-slate-700 dark:text-slate-300">
                  {result.retrieved_chunks}
                </strong>
              </span>

              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                title="Copy Answer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Answer text */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800/60 text-slate-800 dark:text-slate-200 text-base leading-relaxed font-normal">
            {result.answer}
          </div>

          {/* Sources and Evaluation Trigger */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" /> Sources:
              </span>
              {result.sources.length > 0 ? (
                result.sources.map((src, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20"
                  >
                    <FileText className="w-3 h-3" />
                    {src}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No sources attributed</span>
              )}
            </div>

            {onSwitchToEval && (
              <button
                onClick={() => onSwitchToEval(result.question)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-sm transition-all hover:scale-105 active:scale-95"
              >
                <span>Evaluate this in Benchmark</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

