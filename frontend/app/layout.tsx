import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "RAG Evaluation Studio",
  description: "Modern evaluation and benchmarking dashboard for Retrieval-Augmented Generation",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("rag_studio_theme")||"dark";if(t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}else{document.documentElement.classList.remove("dark")}}catch(e){}})()`,
          }}
        />
      </head>
      <body className="antialiased selection:bg-indigo-500/20 selection:text-indigo-400">
        <Providers>
          <div className="relative min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-slate-100 overflow-x-hidden transition-colors duration-300">
            {/* Ambient Aurora Gradient Backgrounds */}
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
              <div className="absolute -top-[25%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-transparent blur-3xl animate-pulse-slow" />
              <div className="absolute top-[20%] -right-[15%] w-[45vw] h-[45vw] rounded-full bg-gradient-to-bl from-pink-500/10 via-rose-500/5 to-transparent blur-3xl" />
              <div className="absolute -bottom-[20%] left-[20%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-tr from-cyan-500/10 via-emerald-500/10 to-transparent blur-3xl animate-pulse-slow" />
              <div className="absolute inset-0 bg-mesh-light dark:bg-mesh-dark opacity-70" />
            </div>

            {/* Main Application Container */}
            <div className="relative z-10 flex flex-col min-h-screen">
              {children}
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
