"use client";

import { useState, useEffect } from "react";
import {
  Sparkles,
  BarChart3,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  FileQuestion,
  HelpCircle,
  Info,
  ChevronDown,
  ChevronUp,
  Loader2,
  ListOrdered,
  PlusCircle,
} from "lucide-react";
import {
  api,
  EvaluationResult,
  EvaluationAllResponse,
  DatasetItem,
} from "@/lib/api";
import { MetricCard } from "../MetricCard";
import { formatScore } from "@/lib/utils";

interface EvaluationSuiteProps {
  initialQuestion?: string;
}

export function EvaluationSuite({ initialQuestion = "" }: EvaluationSuiteProps) {
  const [activeSubTab, setActiveSubTab] = useState<"single" | "all" | "custom">(
    "single"
  );

  // Dataset items
  const [dataset, setDataset] = useState<DatasetItem[]>([]);
  const [loadingDataset, setLoadingDataset] = useState(false);

  // Single Evaluation state
  const [selectedQuestion, setSelectedQuestion] = useState(
    initialQuestion || "What is Python?"
  );
  const [singleResult, setSingleResult] = useState<EvaluationResult | null>(null);
  const [singleLoading, setSingleLoading] = useState(false);
  const [singleError, setSingleError] = useState<string | null>(null);

  // Benchmark All state
  const [allResult, setAllResult] = useState<EvaluationAllResponse | null>(null);
  const [allLoading, setAllLoading] = useState(false);
  const [allError, setAllError] = useState<string | null>(null);
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  // Custom question state
  const [customQuestion, setCustomQuestion] = useState("");
  const [customExpectedAnswer, setCustomExpectedAnswer] = useState("");
  const [customExpectedSources, setCustomExpectedSources] = useState("python.txt");
  const [customResult, setCustomResult] = useState<EvaluationResult | null>(null);
  const [customLoading, setCustomLoading] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  // Sync initialQuestion when passed
  useEffect(() => {
    if (initialQuestion) {
      setSelectedQuestion(initialQuestion);
      setActiveSubTab("single");
    }
  }, [initialQuestion]);

  // Load dataset for dropdown
  useEffect(() => {
    async function fetchDataset() {
      setLoadingDataset(true);
      try {
        const data = await api.getDataset();
        setDataset(data);
        if (data.length > 0 && !initialQuestion) {
          setSelectedQuestion(data[0].question);
        }
      } catch {
        // Fallback preset
        setDataset([
          { question: "What is Python?", expected_answer: "", expected_sources: ["python.txt"] },
          { question: "What is Pandas?", expected_answer: "", expected_sources: ["python.txt"] },
          { question: "What is NumPy?", expected_answer: "", expected_sources: ["python.txt"] },
          { question: "What is Matplotlib?", expected_answer: "", expected_sources: ["python.txt"] },
        ]);
      } finally {
        setLoadingDataset(false);
      }
    }
    fetchDataset();
  }, [initialQuestion]);

  const handleRunSingle = async () => {
    if (!selectedQuestion.trim()) return;
    setSingleLoading(true);
    setSingleError(null);
    try {
      const res = await api.evaluateSingle(selectedQuestion);
      setSingleResult(res);
    } catch (err: any) {
      setSingleError(err.message || "Evaluation failed");
      setSingleResult(null);
    } finally {
      setSingleLoading(false);
    }
  };

  const handleRunAll = async () => {
    setAllLoading(true);
    setAllError(null);
    try {
      const res = await api.evaluateAll();
      setAllResult(res);
    } catch (err: any) {
      setAllError(err.message || "Benchmark failed");
      setAllResult(null);
    } finally {
      setAllLoading(false);
    }
  };

  const handleRunCustom = async () => {
    if (!customQuestion.trim() || !customExpectedAnswer.trim()) {
      setCustomError("Question and Expected Answer are required.");
      return;
    }
    setCustomLoading(true);
    setCustomError(null);
    try {
      const sources = customExpectedSources
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await api.evaluateCustom({
        question: customQuestion,
        expected_answer: customExpectedAnswer,
        expected_sources: sources,
      });
      setCustomResult(res);
    } catch (err: any) {
      setCustomError(err.message || "Custom evaluation failed");
      setCustomResult(null);
    } finally {
      setCustomLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Sub-tab Selector */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 mb-2">
            <BarChart3 className="w-3.5 h-3.5" />
            Evaluation Benchmark Engine
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            RAG Evaluation & Metric Scoring
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Measures Precision, Recall, Faithfulness, Relevance, and Correctness.
          </p>
        </div>

        {/* Sub-tab Pills */}
        <div className="flex items-center p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium">
          <button
            onClick={() => setActiveSubTab("single")}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeSubTab === "single"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Single Question
          </button>
          <button
            onClick={() => setActiveSubTab("all")}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeSubTab === "all"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Full Benchmark (/evaluate-all)
          </button>
          <button
            onClick={() => setActiveSubTab("custom")}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeSubTab === "custom"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Ad-hoc Test
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* SUB-TAB 1: SINGLE QUESTION EVALUATION */}
      {/* ============================================================ */}
      {activeSubTab === "single" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          {/* Controls */}
          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Select Question from Benchmark Dataset
            </label>

            <div className="flex flex-col sm:flex-row items-stretch gap-3">
              <select
                value={selectedQuestion}
                onChange={(e) => setSelectedQuestion(e.target.value)}
                className="flex-1 px-4 py-3 rounded-2xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              >
                {dataset.map((item, idx) => (
                  <option key={idx} value={item.question}>
                    {item.question}
                  </option>
                ))}
              </select>

              <button
                onClick={handleRunSingle}
                disabled={singleLoading || !selectedQuestion}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-indigo-500/30 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
              >
                {singleLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Evaluating with LLM Judge...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Run Evaluation</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {singleError && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span>{singleError}</span>
            </div>
          )}

          {/* Results display */}
          {singleResult && (
            <div className="space-y-6 animate-in fade-in-50 duration-300">
              {/* Overall Score Banner */}
              <div className="glass-panel p-6 rounded-3xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase font-extrabold tracking-wider text-indigo-600 dark:text-indigo-400">
                    Overall Benchmark Score
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold mt-1 text-slate-900 dark:text-white">
                    {singleResult.question}
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                      {formatScore(singleResult.overall_score)}
                    </span>
                    <span className="text-xs text-slate-400 block font-medium">
                      / 1.00 Total Score
                    </span>
                  </div>
                </div>
              </div>

              {/* 5 Core Metric Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <MetricCard
                  label="Precision"
                  score={singleResult.precision}
                  description="Relevant Retrieved / Total Retrieved"
                  type="precision"
                />
                <MetricCard
                  label="Recall"
                  score={singleResult.recall}
                  description="Relevant Retrieved / Total Expected"
                  type="recall"
                />
                <MetricCard
                  label="Faithfulness"
                  score={singleResult.faithfulness}
                  description="Context grounding (no hallucination)"
                  type="faithfulness"
                />
                <MetricCard
                  label="Relevance"
                  score={singleResult.relevance}
                  description="Direct answer to question"
                  type="relevance"
                />
                <MetricCard
                  label="Correctness"
                  score={singleResult.correctness}
                  description="Matches reference ground truth"
                  type="correctness"
                />
              </div>

              {/* Answers & Ground Truth Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Generated Answer */}
                <div className="glass-panel p-5 rounded-2xl space-y-2 border-indigo-500/20">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                    Generated Answer (RAG Pipeline)
                  </span>
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {singleResult.generated_answer}
                  </p>
                  <div className="pt-2 flex items-center gap-2 text-xs text-slate-500">
                    <span>Retrieved Sources:</span>
                    {singleResult.retrieved_sources.map((s, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500 font-mono text-[11px]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Expected Reference Answer */}
                <div className="glass-panel p-5 rounded-2xl space-y-2 border-emerald-500/20">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                    Expected Ground Truth
                  </span>
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {singleResult.expected_answer}
                  </p>
                  <div className="pt-2 flex items-center gap-2 text-xs text-slate-500">
                    <span>Expected Sources:</span>
                    {singleResult.expected_sources.map((s, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-500 font-mono text-[11px]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* LLM Judge Reasoning */}
              {singleResult.reason && (
                <div className="glass-panel p-5 rounded-2xl border-purple-500/30 bg-purple-500/5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                    <Sparkles className="w-4 h-4" />
                    <span>LLM Judge Evaluation Reasoning</span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 italic">
                    "{singleResult.reason}"
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* SUB-TAB 2: FULL DATASET BENCHMARK */}
      {/* ============================================================ */}
      {activeSubTab === "all" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          <div className="glass-panel p-6 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold">Benchmark Entire Dataset</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Executes retrieval, synthesis, and scoring across all test cases in{" "}
                <code className="text-indigo-500 font-mono">data/evaluation.json</code>.
              </p>
            </div>

            <button
              onClick={handleRunAll}
              disabled={allLoading}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-emerald-500/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              {allLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Benchmarking Dataset...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Run Full Benchmark</span>
                </>
              )}
            </button>
          </div>

          {allError && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span>{allError}</span>
            </div>
          )}

          {allResult && (
            <div className="space-y-6 animate-in fade-in-50 duration-300">
              {/* Summary Metrics Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <MetricCard
                  label="Avg Precision"
                  score={allResult.evaluation_summary.precision}
                  description="Dataset average"
                  type="precision"
                  compact
                />
                <MetricCard
                  label="Avg Recall"
                  score={allResult.evaluation_summary.recall}
                  description="Dataset average"
                  type="recall"
                  compact
                />
                <MetricCard
                  label="Avg Faithfulness"
                  score={allResult.evaluation_summary.faithfulness}
                  description="Dataset average"
                  type="faithfulness"
                  compact
                />
                <MetricCard
                  label="Avg Relevance"
                  score={allResult.evaluation_summary.relevance}
                  description="Dataset average"
                  type="relevance"
                  compact
                />
                <MetricCard
                  label="Avg Correctness"
                  score={allResult.evaluation_summary.correctness}
                  description="Dataset average"
                  type="correctness"
                  compact
                />
                <MetricCard
                  label="Overall Benchmark"
                  score={allResult.evaluation_summary.overall_score}
                  description={`${allResult.evaluation_summary.questions_evaluated} Questions`}
                  type="overall"
                  compact
                />
              </div>

              {/* Itemized Results Table */}
              <div className="glass-panel rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <ListOrdered className="w-4 h-4 text-indigo-500" />
                    Itemized Test Case Results
                  </h4>
                  <span className="text-xs text-slate-500">
                    Click any row to expand details & judge reason
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-3 px-4">Question</th>
                        <th className="py-3 px-3 text-center">Precision</th>
                        <th className="py-3 px-3 text-center">Recall</th>
                        <th className="py-3 px-3 text-center">Faithful</th>
                        <th className="py-3 px-3 text-center">Relevance</th>
                        <th className="py-3 px-3 text-center">Correct</th>
                        <th className="py-3 px-3 text-center font-bold">Overall</th>
                        <th className="py-3 px-3 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                      {allResult.results.map((row, idx) => {
                        const isExpanded = expandedRow === idx;
                        return (
                          <tr
                            key={idx}
                            onClick={() =>
                              setExpandedRow(isExpanded ? null : idx)
                            }
                            className="hover:bg-indigo-500/5 cursor-pointer transition-colors"
                          >
                            <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-white max-w-xs truncate">
                              {row.question}
                            </td>
                            <td className="py-3.5 px-3 text-center font-semibold text-emerald-500">
                              {formatScore(row.precision)}
                            </td>
                            <td className="py-3.5 px-3 text-center font-semibold text-cyan-500">
                              {formatScore(row.recall)}
                            </td>
                            <td className="py-3.5 px-3 text-center font-semibold text-violet-500">
                              {formatScore(row.faithfulness)}
                            </td>
                            <td className="py-3.5 px-3 text-center font-semibold text-amber-500">
                              {formatScore(row.relevance)}
                            </td>
                            <td className="py-3.5 px-3 text-center font-semibold text-pink-500">
                              {formatScore(row.correctness)}
                            </td>
                            <td className="py-3.5 px-3 text-center font-bold text-indigo-500">
                              {formatScore(row.overall_score)}
                            </td>
                            <td className="py-3.5 px-3 text-center">
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 mx-auto text-slate-400" />
                              ) : (
                                <ChevronDown className="w-4 h-4 mx-auto text-slate-400" />
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Expanded Details Drawer */}
                {expandedRow !== null && allResult.results[expandedRow] && (
                  <div className="p-5 bg-slate-50 dark:bg-slate-950/70 border-t border-slate-200 dark:border-slate-800 space-y-3 animate-in fade-in-50 duration-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="font-bold text-indigo-500 block mb-1">
                          Generated Answer:
                        </span>
                        <p className="text-slate-800 dark:text-slate-200">
                          {allResult.results[expandedRow].generated_answer}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="font-bold text-emerald-500 block mb-1">
                          Expected Answer:
                        </span>
                        <p className="text-slate-800 dark:text-slate-200">
                          {allResult.results[expandedRow].expected_answer}
                        </p>
                      </div>
                    </div>
                    {allResult.results[expandedRow].reason && (
                      <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs">
                        <span className="font-bold text-purple-600 dark:text-purple-400 block mb-0.5">
                          Judge Explanation:
                        </span>
                        <p className="text-slate-700 dark:text-slate-300 italic">
                          {allResult.results[expandedRow].reason}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* SUB-TAB 3: AD-HOC CUSTOM QUESTION EVALUATION */}
      {/* ============================================================ */}
      {activeSubTab === "custom" && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <h3 className="font-bold text-base flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-indigo-500" />
              Evaluate Ad-hoc Question (/evaluate-custom)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Test any custom question against your ChromaDB index without needing it saved in{" "}
              <code className="text-indigo-500 font-mono">data/evaluation.json</code>.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Question:
                </label>
                <input
                  type="text"
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  placeholder="e.g. What is Python used for?"
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Expected Reference Answer:
                </label>
                <textarea
                  rows={2}
                  value={customExpectedAnswer}
                  onChange={(e) => setCustomExpectedAnswer(e.target.value)}
                  placeholder="e.g. Python is commonly used for web development, data science, and automation."
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Expected Source Documents (comma-separated):
                </label>
                <input
                  type="text"
                  value={customExpectedSources}
                  onChange={(e) => setCustomExpectedSources(e.target.value)}
                  placeholder="python.txt"
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-300 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <button
                onClick={handleRunCustom}
                disabled={customLoading || !customQuestion.trim() || !customExpectedAnswer.trim()}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm flex items-center gap-2 shadow-md hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
              >
                {customLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Running Custom Evaluation...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Evaluate Custom Input</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {customError && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span>{customError}</span>
            </div>
          )}

          {customResult && (
            <div className="space-y-4 animate-in fade-in-50 duration-300">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <MetricCard
                  label="Precision"
                  score={customResult.precision}
                  description="Retrieval precision"
                  type="precision"
                  compact
                />
                <MetricCard
                  label="Recall"
                  score={customResult.recall}
                  description="Retrieval recall"
                  type="recall"
                  compact
                />
                <MetricCard
                  label="Faithfulness"
                  score={customResult.faithfulness}
                  description="Context grounding"
                  type="faithfulness"
                  compact
                />
                <MetricCard
                  label="Relevance"
                  score={customResult.relevance}
                  description="Question relevance"
                  type="relevance"
                  compact
                />
                <MetricCard
                  label="Correctness"
                  score={customResult.correctness}
                  description="Answer correctness"
                  type="correctness"
                  compact
                />
              </div>

              <div className="glass-panel p-5 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-500 uppercase">
                    Generated Answer
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    Overall Score: {formatScore(customResult.overall_score)}
                  </span>
                </div>
                <p className="text-sm text-slate-800 dark:text-slate-200">
                  {customResult.generated_answer}
                </p>
                {customResult.reason && (
                  <p className="text-xs italic text-slate-500 dark:text-slate-400 pt-1">
                    "{customResult.reason}"
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

