# RAG Evaluation Studio – Next.js Frontend

A modern, responsive Next.js frontend for interacting with and benchmarking Retrieval-Augmented Generation (RAG) evaluation pipelines.

Built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **Tailwind CSS**, and **`next-themes`** with dark and light mode support and vibrant aurora gradient accents.

---

## 🎨 Features & Capabilities

- 🌗 **Dark & Light Mode**: Seamless theme switching with system detection and persistence via `next-themes`.
- 🔮 **Modern Glassmorphic UI**: Ambient mesh gradients, frosted glass panels, glowing borders, and responsive layouts.
- 💬 **Ask & RAG Querying**:
  - Interactive QA playground connecting to `POST /ask`.
  - Preset questions ("What is Python?", "What is Pandas?", etc.).
  - Context grounding verification, response latency, retrieved chunk count, and source badges.
  - "Evaluate this in Benchmark" shortcut button.
- 📊 **Evaluation Suite**:
  - **Single Question Evaluator (`POST /evaluate`)**: Evaluates against `evaluation.json` and renders all 5 core metrics (**Precision**, **Recall**, **Faithfulness**, **Relevance**, **Correctness**) plus the Overall Score and LLM judge reasoning.
  - **Full Benchmark Runner (`POST /evaluate-all`)**: One-click benchmark of the entire dataset with average scores and an expandable itemized results table.
  - **Ad-hoc Custom Evaluator (`POST /evaluate-custom`)**: Test any custom question and expected ground truth without modifying `data/evaluation.json`.
- 🔬 **RAG Step Inspector**:
  - **Step 1 - Chunking (`POST /chunk`)**: Interactive text chunking with customizable `chunk_size` and `overlap`.
  - **Step 2 - Embedding (`POST /embed`)**: Vector embedding generation with dimension count and sample vector preview.
  - **Step 3 - Vector Retrieval (`POST /retrieve`)**: Query ChromaDB directly to inspect retrieved chunks, similarity distances, and source metadata.
  - **Step 4 - Generation (`POST /generate`)**: Test context-grounded LLM synthesis from custom context chunks.
- 🧮 **Metrics Lab**:
  - **Retrieval Metrics Calculator (`POST /metrics/retrieval`)**: Test Precision and Recall formulas with custom retrieved and expected sources.
  - **LLM Judge Tester (`POST /metrics/llm`)**: Test Faithfulness, Relevance, and Correctness with custom question, context, and answer.
- 📚 **Knowledge Base**:
  - One-click document indexing (`POST /index`) with optional force re-indexing.
  - Real-time ChromaDB status (collection name, chunk count, API key status, model names).
  - Dataset explorer displaying benchmark items from `data/evaluation.json` (`GET /dataset`).
- 🩺 **Live API Health**:
  - Real-time indicator in the navigation bar connecting to `GET /health`.
  - Direct link to Swagger interactive API documentation (`/docs`).

---

## 🚀 Getting Started

### 1. Start the FastAPI Backend

Ensure your FastAPI backend is running on `http://127.0.0.1:8000`:

```bash
# In the root repository directory
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Configure Frontend Environment (Optional)

The frontend defaults to `http://127.0.0.1:8000`. You can customize it in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

### 3. Run the Next.js Development Server

```bash
cd frontend
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🏗️ Project Structure

```text
frontend/
├── app/
│   ├── layout.tsx              # Root HTML with ambient gradient background and ThemeProvider
│   ├── page.tsx                # Main tabbed studio interface
│   ├── globals.css             # Tailwind layers, theme variables, glassmorphic styling
│   └── providers.tsx           # next-themes Provider wrapper
├── components/
│   ├── Navbar.tsx              # Brand logo, API health pill, Swagger link, Theme toggle
│   ├── ThemeToggle.tsx         # Dark/light mode switcher
│   ├── MetricCard.tsx          # Metric card with visual progress bar, color accents & score
│   └── tabs/
│       ├── AskPlayground.tsx   # Interactive RAG QA interface
│       ├── EvaluationSuite.tsx # Single, full benchmark (/evaluate-all), and ad-hoc evaluation
│       ├── PipelineInspector.tsx # Step-by-step Chunk, Embed, Retrieve, and Generate
│       ├── MetricLab.tsx       # Formula calculators for Precision/Recall and LLM Judge
│       └── KnowledgeBase.tsx   # Indexing trigger and dataset explorer
├── lib/
│   ├── api.ts                  # Type-safe API client for all backend endpoints
│   └── utils.ts                # Class merging and score formatting helpers
├── next.config.js              # Next.js configuration & path aliases
├── tailwind.config.js          # Tailwind theme, custom colors, mesh gradients
└── tsconfig.json               # TypeScript configuration
```

