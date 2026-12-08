"use client";

import { useState, useCallback } from "react";
import type { AnalysisResult } from "@/lib/types";
import {
  AnalysisError, analyzeDiscussion, demoAnalysis, type AnalysisResponse, type ApiConfig,
} from "@/lib/analysis";
import { SAMPLE_INPUT_CN } from "@/lib/sample-data";
import { InputView } from "@/components/input-view";
import { AnalyzingView } from "@/components/analyzing-view";
import { ResultView } from "@/components/result-view";
import { ApiKeyButton, useApiConfig } from "@/components/api-key-panel";

type AppPhase = "input" | "analyzing" | "result";

async function requestAnalysis(text: string, config: ApiConfig): Promise<AnalysisResponse> {
  if (process.env.NEXT_PUBLIC_PAGES_BUILD === "true") {
    try {
      return await analyzeDiscussion(text, config);
    } catch (error) {
      if (error instanceof AnalysisError) throw error;
      throw new Error("无法连接模型服务，请检查网络、Base URL 和服务商是否允许浏览器跨域请求（CORS）。");
    }
  }
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      userApiKey: config.apiKey,
      userBaseUrl: config.baseUrl,
      userModel: config.model,
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "分析失败，请稍后重试");
  return data;
}

export default function Home() {
  const [phase, setPhase] = useState<AppPhase>("input");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isMock, setIsMock] = useState(false);
  const [mockMatchesSample, setMockMatchesSample] = useState(false);
  const [originalInput, setOriginalInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const { config, saveConfig } = useApiConfig();

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }, []);

  const showResult = (data: AnalysisResponse) => {
    setResult(data.result);
    setIsMock(data.mock);
    setMockMatchesSample(data.mockMatchesSample ?? false);
    setPhase("result");
    window.scrollTo(0, 0);
  };

  const handleDemo = () => {
    setError(null);
    setOriginalInput(SAMPLE_INPUT_CN);
    showResult(demoAnalysis(SAMPLE_INPUT_CN));
  };

  const handleAnalyze = async (text: string) => {
    setOriginalInput(text);
    setPhase("analyzing");
    setError(null);

    try {
      showResult(await requestAnalysis(text, config));
    } catch (e) {
      setError(e instanceof Error ? e.message : "分析过程中出现错误");
      setPhase("input");
      window.scrollTo(0, 0);
    }
  };

  const handleNewAnalysis = () => {
    setResult(null);
    setOriginalInput("");
    setIsMock(false);
    setMockMatchesSample(false);
    setError(null);
    setPhase("input");
    window.scrollTo(0, 0);
  };

  return (
    <div className="flex flex-1 flex-col">
      {/* Header */}
      <header className="border-b border-stone-200/60 px-6 py-4 backdrop-blur-sm bg-[#f8f8f6]/80 sticky top-0 z-10">
        <div className={`mx-auto flex items-center justify-between transition-all ${phase === "result" ? "max-w-6xl" : "max-w-3xl"}`}>
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1a1a2e] text-[11px] font-bold text-white">
              A
            </div>
            <h1 className="text-base font-semibold tracking-tight text-[#1a1a2e]">
              ActionBridge
            </h1>
          </div>
          <ApiKeyButton config={config} onSave={saveConfig} onToast={showToast} />
        </div>
      </header>

      {/* Error banner */}
      {error && phase === "input" && (
        <div className="mx-auto mt-4 w-full max-w-3xl px-6" style={{ animation: "fadeIn 0.3s ease-out" }}>
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
            <button
              onClick={() => setError(null)}
              className="ml-3 text-red-400 hover:text-red-600"
            >
              关闭
            </button>
          </div>
        </div>
      )}

      {/* Phase rendering */}
      {phase === "input" && (
        <InputView config={config} initialText={originalInput} onAnalyze={handleAnalyze} onDemo={handleDemo} />
      )}
      {phase === "analyzing" && <AnalyzingView />}
      {phase === "result" && result && (
        <ResultView
          result={result}
          originalInput={originalInput}
          isMock={isMock}
          mockMatchesSample={mockMatchesSample}
          onUpdateResult={setResult}
          onNewAnalysis={handleNewAnalysis}
          onToast={showToast}
        />
      )}

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-[#1a1a2e] px-5 py-2.5 text-sm text-white shadow-lg"
          style={{ animation: "toastIn 0.25s ease-out" }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
