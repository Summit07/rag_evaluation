"use client";

import { Sparkles, Terminal, BookOpen, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { HealthData, API_BASE_URL } from "@/lib/api";

interface NavbarProps {
  health: HealthData | null;
  loading: boolean;
  onRefreshHealth: () => void;
}

export function Navbar({ health, loading, onRefreshHealth }: NavbarProps) {
  const isHealthy = health?.status === "running";

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 shadow-md shadow-indigo-500/20 text-white">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                RAG Studio
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                Evaluation Suite
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
              Precision · Recall · Faithfulness · Relevance · Correctness
            </p>
          </div>
        </div>

        {/* Status & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Health Pill */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
            <span
              className={`w-2 h-2 rounded-full ${
                isHealthy
                  ? "bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]"
                  : "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]"
              }`}
            />
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {isHealthy ? "API Ready" : "Connecting..."}
            </span>

            {health && (
              <span className="hidden md:inline-block text-slate-400 dark:text-slate-500 border-l border-slate-300 dark:border-slate-700 pl-2">
                {health.documents} chunks indexed
              </span>
            )}

            <button
              onClick={onRefreshHealth}
              disabled={loading}
              className="ml-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors disabled:opacity-50"
              title="Refresh API Status"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin text-indigo-500" : ""}`}
              />
            </button>
          </div>

          {/* Swagger / Docs Link */}
          <a
            href={`${API_BASE_URL}/docs`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 transition-all hover:scale-105 active:scale-95 shadow-sm"
            title="Open Interactive Swagger Documentation"
          >
            <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden sm:inline">Swagger</span> Docs
          </a>

          {/* Theme Toggle */}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

