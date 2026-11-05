"use client";

import { useState, useEffect } from "react";
import {
  Database,
  RefreshCw,
  FolderOpen,
  FileText,
  CheckCircle2,
  AlertCircle,
  Play,
  ArrowRight,
  Loader2,
  HardDrive,
  ShieldCheck,
} from "lucide-react";
import { api, HealthData, DatasetItem, IndexResponse } from "@/lib/api";

interface KnowledgeBaseProps {
  health: HealthData | null;
  onRefreshHealth: () => void;
  onSelectQuestion?: (question: string) => void;
}

export function KnowledgeBase({
  health,
  onRefreshHealth,
  onSelectQuestion,
}: KnowledgeBaseProps) {
  const [forceReindex, setForceReindex] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [indexResult, setIndexResult] = useState<IndexResponse | null>(null);
  const [indexError, setIndexError] = useState<string | null>(null);

  const [dataset, setDataset] = useState<DatasetItem[]>([]);
  const [loadingDataset, setLoadingDataset] = useState(false);

  const fetchDataset = async () => {
    setLoadingDataset(true);
    try {
      const items = await api.getDataset();
      setDataset(items);
    } catch {
      // ignore
    } finally {
      setLoadingDataset(false);
    }
  };

  useEffect(() => {
    fetchDataset();
  }, []);

  const handleIndex = async () => {
    setIndexing(true);
    setIndexError(null);
    setIndexResult(null);
    try {
      const res = await api.indexDocuments(forceReindex);
      setIndexResult(res);
      onRefreshHealth();
    } catch (err: any) {
      setIndexError(err.message || "Indexing failed");
    } finally {
      setIndexing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 mb-2">
            <Database className="w-3.5 h-3.5" />
            Vector Storage & Benchmarks
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            Knowledge Base & Ingestion
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your ChromaDB vector collection and explore test cases in the benchmark dataset.
          </p>
        </div>
      </div>

      {/* Indexer and Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Index Action Card */}
        <div className="md:col-span-2 glass-panel p-6 rounded-3xl space-y-4 border-indigo-500/30">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-indigo-500" />
              Document Ingestion (POST /index)
            </h3>
            <span className="text-xs text-slate-500">Source: data/documents</span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400">
            Reads all <code className="text-indigo-500 font-mono">.txt</code> files in{" "}
            <code className="text-indigo-500 font-mono">data/documents/</code>, splits them into 500-char chunks with 50-char overlap, computes OpenAI embeddings, and persists them into ChromaDB.
          </p>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={forceReindex}
                onChange={(e) => setForceReindex(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-700"
              />
              <span>Force re-indexing (even if collection already exists)</span>
            </label>

            <button
              onClick={handleIndex}
              disabled={indexing}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-xs flex items-center gap-2 shadow-md hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              {indexing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Embedding & Indexing...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Run Document Indexing</span>
                </>
              )}
            </button>
          </div>

          {indexError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{indexError}</span>
            </div>
          )}

          {indexResult && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{indexResult.message}</span>
              </div>
              <span className="font-bold">{indexResult.chunks} total chunks</span>
            </div>
          )}
        </div>

        {/* Database Stats Card */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <h3 className="font-bold text-base flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-purple-500" />
            ChromaDB Status
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500">Collection:</span>
              <span className="font-mono font-bold text-indigo-500">
                evaluation_documents
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500">Indexed Chunks:</span>
              <span className="font-mono font-bold text-emerald-500">
                {health?.documents ?? "0"}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500">OpenAI API Key:</span>
              <span
                className={`font-semibold ${
                  health?.openai_api_key_configured
                    ? "text-emerald-500"
                    : "text-rose-500"
                }`}
              >
                {health?.openai_api_key_configured ? "Configured" : "Missing (.env)"}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500">LLM Model:</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">
                {health?.llm_model || "gpt-5.6-luna"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Benchmark Dataset Explorer */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-base">
              Benchmark Dataset (GET /dataset)
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            {dataset.length} reference test cases in data/evaluation.json
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {dataset.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800/80 space-y-2 text-xs hover:border-indigo-500/30 transition-all group"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white text-sm">
                  {item.question}
                </span>
                {onSelectQuestion && (
                  <button
                    onClick={() => onSelectQuestion(item.question)}
                    className="p-1 rounded-lg text-indigo-500 hover:bg-indigo-500/10 transition-colors"
                    title="Test this question in QA Playground"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-slate-500 block mb-0.5">
                  Expected Answer:
                </span>
                <p>{item.expected_answer}</p>
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                <span className="text-[11px] text-slate-500 font-semibold">
                  Source:
                </span>
                {item.expected_sources.map((src, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 font-mono text-[10px]"
                  >
                    {src}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

