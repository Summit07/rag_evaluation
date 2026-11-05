"use client";

import { useState, useEffect } from "react";
import {
  MessageSquare,
  BarChart3,
  Layers,
  Calculator,
  Database,
  ExternalLink,
  Code2,
  Heart,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { AskPlayground } from "@/components/tabs/AskPlayground";
import { EvaluationSuite } from "@/components/tabs/EvaluationSuite";
import { PipelineInspector } from "@/components/tabs/PipelineInspector";
import { MetricLab } from "@/components/tabs/MetricLab";
import { KnowledgeBase } from "@/components/tabs/KnowledgeBase";
import { api, HealthData, API_BASE_URL } from "@/lib/api";

type TabKey = "ask" | "eval" | "pipeline" | "lab" | "kb";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabKey>("ask");
  const [health, setHealth] = useState<HealthData | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [evalQuestion, setEvalQuestion] = useState<string>("");

  const refreshHealth = async () => {
    setHealthLoading(true);
    try {
      const data = await api.getHealth();
      setHealth(data);
    } catch {
      setHealth(null);
    } finally {
      setHealthLoading(false);
    }
  };

  useEffect(() => {
    refreshHealth();
  }, []);

  const handleSwitchToEval = (question: string) => {
    setEvalQuestion(question);
    setActiveTab("eval");
  };

  const handleSelectQuestionForAsk = (question: string) => {
    setActiveTab("ask");
  };

  const tabs: Array<{
    key: TabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }> = [
    { key: "ask", label: "Ask & RAG Query", icon: MessageSquare },
    { key: "eval", label: "Evaluation Suite", icon: BarChart3, badge: "5 Metrics" },
    { key: "pipeline", label: "Step Inspector", icon: Layers, badge: "Under-The-Hood" },
    { key: "lab", label: "Metrics Lab", icon: Calculator },
    { key: "kb", label: "Knowledge Base", icon: Database },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Sticky Navigation Bar */}
      <Navbar
        health={health}
        loading={healthLoading}
        onRefreshHealth={refreshHealth}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200/80 dark:border-slate-800/80">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-md shadow-indigo-500/20 scale-[1.02]"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-400"}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full uppercase tracking-wider font-bold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-indigo-500/10 text-indigo-500 dark:text-indigo-400"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Views */}
        <div className="min-h-[500px]">
          {activeTab === "ask" && (
            <AskPlayground onSwitchToEval={handleSwitchToEval} />
          )}

          {activeTab === "eval" && (
            <EvaluationSuite initialQuestion={evalQuestion} />
          )}

          {activeTab === "pipeline" && <PipelineInspector />}

          {activeTab === "lab" && <MetricLab />}

          {activeTab === "kb" && (
            <KnowledgeBase
              health={health}
              onRefreshHealth={refreshHealth}
              onSelectQuestion={handleSelectQuestionForAsk}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800/80 glass-panel py-6 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              RAG Evaluation System
            </span>
            <span>·</span>
            <span>FastAPI + ChromaDB + Next.js</span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href={`${API_BASE_URL}/docs`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-500 transition-colors flex items-center gap-1"
            >
              <span>Swagger API Docs</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={`${API_BASE_URL}/health`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-500 transition-colors"
            >
              /health
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

