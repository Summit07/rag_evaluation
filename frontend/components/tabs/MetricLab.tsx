"use client";

import { useState } from "react";
import {
  Calculator,
  Scale,
  Brain,
  Play,
  Loader2,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
} from "lucide-react";
import {
  api,
  RetrievalMetricsResponse,
  LLMMetricsResponse,
} from "@/lib/api";
import { MetricCard } from "../MetricCard";
import { formatScore } from "@/lib/utils";

export function MetricLab() {
  const [activeLab, setActiveLab] = useState<"retrieval" | "llm">("retrieval");

  // Retrieval Metrics State
  const [retrievedSourcesInput, setRetrievedSourcesInput] = useState("python.txt, java.txt");
  const [expectedSourcesInput, setExpectedSourcesInput] = useState("python.txt");
  const [retrievalResult, setRetrievalResult] = useState<RetrievalMetricsResponse | null>(null);
  const [retrievalLoading, setRetrievalLoading] = useState(false);
  const [retrievalError, setRetrievalError] = useState<string | null>(null);

  // LLM Judge State
  const [judgeQuestion, setJudgeQuestion] = useState("What is Python?");
  const [judgeContext, setJudgeContext] = useState("Python is a high-level programming language.");
  const [judgeAnswer, setJudgeAnswer] = useState("Python is a high-level programming language.");
  const [judgeExpected, setJudgeExpected] = useState("Python is a high-level programming language.");
  const [judgeResult, setJudgeResult] = useState<LLMMetricsResponse | null>(null);
  const [judgeLoading, setJudgeLoading] = useState(false);
  const [judgeError, setJudgeError] = useState<string | null>(null);

  const handleCalcRetrieval = async () => {
    setRetrievalLoading(true);
    setRetrievalError(null);
    try {
      const retrieved = retrievedSourcesInput.split(",").map((s) => s.trim()).filter(Boolean);
      const expected = expectedSourcesInput.split(",").map((s) => s.trim()).filter(Boolean);
      const res = await api.calculateRetrievalMetrics(retrieved, expected);
      setRetrievalResult(res);
    } catch (err: any) {
      setRetrievalError(err.message || "Failed to calculate retrieval metrics");
      setRetrievalResult(null);
    } finally {
      setRetrievalLoading(false);
    }
  };

  const handleRunLLMJudge = async () => {
    if (!judgeQuestion.trim() || !judgeAnswer.trim()) return;
    setJudgeLoading(true);
    setJudgeError(null);
    try {
      const res = await api.evaluateLLMMetrics(
        judgeQuestion,
        judgeContext,
        judgeAnswer,
        judgeExpected
      );
      setJudgeResult(res);
    } catch (err: any) {
      setJudgeError(err.message || "Failed to run LLM judge");
      setJudgeResult(null);
    } finally {
      setJudgeLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 mb-2">
            <Calculator className="w-3.5 h-3.5" />
            Interactive Metric Formulas
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Metrics Lab</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Experiment directly with the formulas behind Precision, Recall, and the LLM Judge rubric.
          </p>
        </div>

        <div className="flex items-center p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium">
          <button
            onClick={() => setActiveLab("retrieval")}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
              activeLab === "retrieval"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Retrieval (Precision & Recall)</span>
          </button>
          <button
            onClick={() => setActiveLab("llm")}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
              activeLab === "llm"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>LLM Judge (3 Criteria)</span>
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* LAB 1: RETRIEVAL METRICS */}
      {/* ============================================================ */}
      {activeLab === "retrieval" && (
        <div className="glass-panel p-6 rounded-3xl space-y-5 animate-in fade-in-50 duration-200">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-emerald-500" />
            <h3 className="font-bold text-lg">POST /metrics/retrieval</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Retrieved Sources (comma-separated):
              </label>
              <input
                type="text"
                value={retrievedSourcesInput}
                onChange={(e) => setRetrievedSourcesInput(e.target.value)}
                placeholder="python.txt, docs.txt"
                className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Total retrieved chunks/sources from vector search.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Expected Ground-Truth Sources (comma-separated):
              </label>
              <input
                type="text"
                value={expectedSourcesInput}
                onChange={(e) => setExpectedSourcesInput(e.target.value)}
                placeholder="python.txt"
                className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Ground-truth sources that genuinely answer the query.
              </span>
            </div>
          </div>

          <button
            onClick={handleCalcRetrieval}
            disabled={retrievalLoading}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            {retrievalLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            <span>Calculate Precision & Recall</span>
          </button>

          {retrievalError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs">
              {retrievalError}
            </div>
          )}

          {retrievalResult && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <MetricCard
                label="Retrieval Precision"
                score={retrievalResult.precision}
                description="Fraction of retrieved items that are relevant"
                type="precision"
              />
              <MetricCard
                label="Retrieval Recall"
                score={retrievalResult.recall}
                description="Fraction of expected items successfully retrieved"
                type="recall"
              />
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* LAB 2: LLM JUDGE METRICS */}
      {/* ============================================================ */}
      {activeLab === "llm" && (
        <div className="glass-panel p-6 rounded-3xl space-y-5 animate-in fade-in-50 duration-200">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-violet-500" />
            <h3 className="font-bold text-lg">POST /metrics/llm</h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Prompts the configured judge model to evaluate Faithfulness, Relevance, and Correctness on a 0 to 1 scale.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Question:
              </label>
              <input
                type="text"
                value={judgeQuestion}
                onChange={(e) => setJudgeQuestion(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Retrieved Context:
              </label>
              <input
                type="text"
                value={judgeContext}
                onChange={(e) => setJudgeContext(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Generated Answer:
              </label>
              <input
                type="text"
                value={judgeAnswer}
                onChange={(e) => setJudgeAnswer(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Expected Ground-Truth Answer:
              </label>
              <input
                type="text"
                value={judgeExpected}
                onChange={(e) => setJudgeExpected(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              />
            </div>
          </div>

          <button
            onClick={handleRunLLMJudge}
            disabled={judgeLoading}
            className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs flex items-center gap-2 shadow-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            {judgeLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Brain className="w-3.5 h-3.5" />}
            <span>Evaluate with LLM Judge</span>
          </button>

          {judgeError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs">
              {judgeError}
            </div>
          )}

          {judgeResult && (
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <MetricCard
                  label="Faithfulness"
                  score={judgeResult.faithfulness}
                  description="Supported by context"
                  type="faithfulness"
                />
                <MetricCard
                  label="Relevance"
                  score={judgeResult.relevance}
                  description="Addresses the question"
                  type="relevance"
                />
                <MetricCard
                  label="Correctness"
                  score={judgeResult.correctness}
                  description="Matches ground truth"
                  type="correctness"
                />
              </div>

              {judgeResult.reason && (
                <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/20 text-xs space-y-1">
                  <span className="font-bold text-violet-600 dark:text-violet-400 block">
                    Judge Explanation:
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 italic">
                    "{judgeResult.reason}"
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

