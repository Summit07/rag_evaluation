"use client";

import { formatScore } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  score: number;
  description: string;
  type: "precision" | "recall" | "faithfulness" | "relevance" | "correctness" | "overall";
  compact?: boolean;
}

const colorMap = {
  precision: {
    text: "text-emerald-500 dark:text-emerald-400",
    border: "border-emerald-500/20 dark:border-emerald-500/30",
    bg: "bg-emerald-500/10",
    bar: "bg-gradient-to-r from-emerald-500 to-teal-400",
    badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  },
  recall: {
    text: "text-cyan-500 dark:text-cyan-400",
    border: "border-cyan-500/20 dark:border-cyan-500/30",
    bg: "bg-cyan-500/10",
    bar: "bg-gradient-to-r from-cyan-500 to-blue-400",
    badge: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30",
  },
  faithfulness: {
    text: "text-violet-500 dark:text-violet-400",
    border: "border-violet-500/20 dark:border-violet-500/30",
    bg: "bg-violet-500/10",
    bar: "bg-gradient-to-r from-violet-500 to-purple-400",
    badge: "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30",
  },
  relevance: {
    text: "text-amber-500 dark:text-amber-400",
    border: "border-amber-500/20 dark:border-amber-500/30",
    bg: "bg-amber-500/10",
    bar: "bg-gradient-to-r from-amber-500 to-orange-400",
    badge: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  },
  correctness: {
    text: "text-pink-500 dark:text-pink-400",
    border: "border-pink-500/20 dark:border-pink-500/30",
    bg: "bg-pink-500/10",
    bar: "bg-gradient-to-r from-pink-500 to-rose-400",
    badge: "bg-pink-500/15 text-pink-600 dark:text-pink-400 border-pink-500/30",
  },
  overall: {
    text: "text-indigo-500 dark:text-indigo-400",
    border: "border-indigo-500/30 dark:border-indigo-500/40",
    bg: "bg-indigo-500/15",
    bar: "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500",
    badge: "bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-500/40 font-bold",
  },
};

export function MetricCard({
  label,
  score,
  description,
  type,
  compact = false,
}: MetricCardProps) {
  const styles = colorMap[type] || colorMap.overall;
  const percentage = Math.min(Math.max(score * 100, 0), 100);

  if (compact) {
    return (
      <div className={`p-3 rounded-xl border ${styles.border} ${styles.bg} transition-all`}>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {label}
          </span>
          <span className={`text-sm font-bold ${styles.text}`}>
            {formatScore(score)}
          </span>
        </div>
        <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full ${styles.bar} rounded-full transition-all duration-700`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`glass-panel p-4 sm:p-5 rounded-2xl border ${styles.border} hover:shadow-lg transition-all duration-300 relative overflow-hidden group`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <span
            className={`inline-block text-[11px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md border ${styles.badge}`}
          >
            {label}
          </span>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
            {description}
          </p>
        </div>

        <div className="text-right">
          <span className={`text-2xl sm:text-3xl font-extrabold ${styles.text}`}>
            {formatScore(score)}
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500 block">
            / 1.00
          </span>
        </div>
      </div>

      {/* Progress Bar with glowing tip */}
      <div className="w-full h-2 bg-slate-200/70 dark:bg-slate-800 rounded-full overflow-hidden relative">
        <div
          className={`h-full ${styles.bar} rounded-full transition-all duration-1000 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

