"use client";

import { useState, useRef } from "react";
import { SAMPLE_INPUT_EN, SAMPLE_INPUT_CN } from "@/lib/sample-data";
import { MOCK_RESULT_CN } from "@/lib/mock-result";
import type { ApiConfig } from "@/lib/analysis";
import { extractPdfText, getPdfPageCount, renderPdfPages } from "@/lib/pdf";
import { recognizePage } from "@/lib/ocr";

const PREVIEW_TASKS = MOCK_RESULT_CN.tasks.slice(0, 2);
const PREVIEW_TOTAL =
  MOCK_RESULT_CN.tasks.length +
  MOCK_RESULT_CN.pendingConfirmations.length +
  MOCK_RESULT_CN.risks.length +
  MOCK_RESULT_CN.nextSteps.length;

const ALLOWED_EXTENSIONS = ["txt", "md", "pdf"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

type UploadStatus = {
  type: "loading" | "success" | "error";
  message: string;
} | null;

function normalizeExtractedText(raw: string): string {
  // pdf-parse sometimes returns page markers like "-- 1 of 3 --" without actual content.
  // We treat those as non-content and avoid filling the editor with noise.
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/^\s*--\s*\d+\s+of\s+\d+\s*--\s*$/gim, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

interface InputViewProps {
  config: ApiConfig;
  initialText?: string;
  onAnalyze: (text: string) => void;
  onDemo: () => void;
}

export function InputView({ config, initialText = "", onAnalyze, onDemo }: InputViewProps) {
  const [text, setText] = useState(initialText);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>(null);
  const [ocrCandidate, setOcrCandidate] = useState<{
    file: File;
    pageCount: number;
  } | null>(null);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrPageLimit, setOcrPageLimit] = useState<1 | 3>(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File) => {
    setOcrCandidate(null);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setUploadStatus({
        type: "error",
        message: `不支持 .${ext} 文件，请上传 .txt、.md 或 .pdf`,
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setUploadStatus({ type: "error", message: "文件超过 5 MB 限制" });
      return;
    }

    setUploadStatus({ type: "loading", message: `正在提取：${file.name}…` });

    try {
      const result = ext === "pdf"
        ? await extractPdfText(file)
        : { text: await file.text() };
      const normalized = normalizeExtractedText(result.text);
      if (ext === "pdf" && normalized.length < 30) {
        const pageCount = result.pageCount ?? await getPdfPageCount(file);
        setOcrPageLimit(1);
        setOcrCandidate({ file, pageCount });
        if (!normalized) {
          setUploadStatus(null);
          return;
        }
      }
      if (!normalized) throw new Error("文件中未提取到有效文本内容");

      setText(normalized);
      const charCount = normalized.length;
      setUploadStatus({
        type: "success",
        message: `已从 ${file.name} 提取 ${charCount} 字，请检查后点击「开始分析」`,
      });
    } catch (e) {
      setUploadStatus({
        type: "error",
        message: e instanceof Error ? e.message : "文件解析失败",
      });
    }
  };

  const handleTryOcr = async () => {
    if (!ocrCandidate) return;
    setOcrBusy(true);
    setUploadStatus({ type: "loading", message: "正在进行 OCR 识别（准备渲染页面…）" });
    try {
      if (!config.apiKey) throw new Error("请在右上角配置具有图像识别权限的 API Key");
      const pageImages = await renderPdfPages(ocrCandidate.file, ocrPageLimit);
      const chunks: string[] = [];
      for (let i = 0; i < pageImages.length; i++) {
        setUploadStatus({ type: "loading", message: `正在进行 OCR 识别（第 ${i + 1}/${pageImages.length} 页）…` });
        let pageText: string;
        if (process.env.NEXT_PUBLIC_PAGES_BUILD === "true") {
          try {
            pageText = await recognizePage(pageImages[i], config);
          } catch (e) {
            if (e instanceof TypeError) {
              throw new Error("浏览器无法连接 OCR 服务，请检查 Base URL、网络和服务商的跨域访问设置");
            }
            throw e;
          }
        } else {
          const response = await fetch("/api/ocr", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ imageDataUrl: pageImages[i], ...config }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "OCR 识别失败");
          pageText = data.text;
        }
        const part = normalizeExtractedText(pageText);
        if (part) chunks.push(part);
      }

      const merged = normalizeExtractedText(chunks.join("\n\n"));
      if (!merged) throw new Error("OCR 未识别到有效文本");

      setText(merged);
      setOcrCandidate(null);
      setUploadStatus({
        type: "success",
        message: `OCR 已提取前 ${pageImages.length} 页文本并回填，请检查后点击「开始分析」`,
      });
    } catch (e) {
      setUploadStatus({
        type: "error",
        message: e instanceof Error ? e.message : "OCR 过程中出现错误",
      });
    } finally {
      setOcrBusy(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col items-center px-6 py-6 sm:py-10">
      <div
        className="w-full max-w-3xl"
        style={{ animation: "fadeIn 0.4s ease-out" }}
      >
        {/* Hero */}
        <section className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-[#1a1a2e] sm:text-4xl leading-tight">
            讨论结束了，
            <br className="sm:hidden" />
            然后呢？
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-500">
            把会议记录、群聊讨论粘贴进来，自动提取任务、负责人、截止时间、风险和待确认事项。不是摘要，是可执行的下一步。
          </p>
          <button
            type="button"
            onClick={onDemo}
            className="mt-4 rounded-xl bg-[#4a6cf7] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#3b5de7]"
          >
            体验中文示例
          </button>
        </section>

        {/* Value Props */}
        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: "01",
              title: "任务与负责人",
              desc: "从对话中识别具体的 action item，归属到人",
            },
            {
              icon: "02",
              title: "风险与依赖",
              desc: "标记可能阻塞或延期的隐患",
            },
            {
              icon: "03",
              title: "待确认事项",
              desc: "模糊的口头共识变成明确的确认清单",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-stone-200/60 bg-white px-5 py-4 shadow-sm"
            >
              <span className="text-xs font-semibold text-[#4a6cf7]/70">
                {item.icon}
              </span>
              <p className="mt-2 text-sm font-semibold text-[#1a1a2e]">
                {item.title}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-stone-500">
                {item.desc}
              </p>
            </div>
          ))}
        </section>

        {/* Sample Output Preview — non-interactive, visually distinct */}
        <section className="mb-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">
            看一段讨论是如何被收口成 todo list ↓
          </p>
          <div className="relative rounded-2xl border border-dashed border-stone-300/70 bg-stone-50/60 p-5 select-none">
            <span className="absolute top-3 right-3 rounded-full bg-stone-200/70 px-2 py-0.5 text-[10px] font-semibold text-stone-500 tracking-wide">
              PREVIEW
            </span>

            <div className="flex flex-wrap gap-x-5 gap-y-1.5 mb-4">
              <span className="text-xs text-stone-400">
                <strong className="text-sm text-[#4a6cf7]/70">
                  {MOCK_RESULT_CN.tasks.length}
                </strong>{" "}
                项任务
              </span>
              <span className="text-xs text-stone-400">
                <strong className="text-sm text-violet-500/70">
                  {MOCK_RESULT_CN.pendingConfirmations.length}
                </strong>{" "}
                项待确认
              </span>
              <span className="text-xs text-stone-400">
                <strong className="text-sm text-amber-500/70">
                  {MOCK_RESULT_CN.risks.length}
                </strong>{" "}
                个风险
              </span>
              <span className="text-xs text-stone-400">
                <strong className="text-sm text-emerald-500/70">
                  {MOCK_RESULT_CN.nextSteps.length}
                </strong>{" "}
                个下一步
              </span>
            </div>

            <div className="space-y-3 border-l-2 border-[#4a6cf7]/30 pl-4 opacity-80">
              {PREVIEW_TASKS.map((t) => (
                <div key={t.id}>
                  <div className="flex items-start gap-2">
                    <span className="mt-1 flex h-4 w-4 shrink-0 rounded border border-stone-300/80" />
                    <div className="min-w-0">
                      <p className="text-sm text-stone-700 leading-relaxed">
                        {t.description}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-400">
                        {t.owner && (
                          <span>
                            负责人：
                            <span className="text-stone-600">{t.owner}</span>
                          </span>
                        )}
                        {t.deadline && (
                          <span>
                            截止：
                            <span className="text-stone-600">
                              {t.deadline}
                            </span>
                          </span>
                        )}
                        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-stone-600">
                          {({ high: "高置信", medium: "中置信", low: "低置信" })[t.confidence]}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-stone-400/80">
                        依据：&ldquo;
                        {t.sourceExcerpt.length > 45
                          ? t.sourceExcerpt.slice(0, 45) + "…"
                          : t.sourceExcerpt}
                        &rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs text-stone-400">
              + 还有 {PREVIEW_TOTAL - PREVIEW_TASKS.length} 项 · 每条可确认、可编辑、可导出
            </p>
          </div>
        </section>

        {/* Input Area */}
        <section>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="discussion-input"
              className="text-sm font-medium text-stone-600"
            >
              粘贴讨论内容
            </label>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadStatus?.type === "loading"}
              className="flex items-center gap-1.5 text-xs font-medium text-stone-400 hover:text-[#4a6cf7] transition-colors disabled:opacity-50"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                className="shrink-0"
              >
                <path
                  d="M8 1v10M4 5l4-4 4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M2 11v2a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {uploadStatus?.type === "loading" ? "提取中…" : "或 上传文件"}
              <span className="text-stone-300">.txt .md .pdf</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileUpload(f);
                e.target.value = "";
              }}
            />
          </div>

          <textarea
            id="discussion-input"
            className="w-full resize-y rounded-2xl border border-stone-200 bg-white px-5 py-4 text-sm leading-relaxed text-[#1a1a2e] shadow-sm placeholder:text-stone-400 focus:border-[#4a6cf7]/40 focus:outline-none focus:ring-2 focus:ring-[#4a6cf7]/10 transition-shadow"
            rows={8}
            placeholder={
              "支持任意格式：会议记录、Slack 对话、Zoom transcript、随手记的要点……\n\n也可以直接上传 .txt / .md / .pdf 文件，系统会自动提取文本。"
            }
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          {/* Upload status feedback */}
          {uploadStatus && (
            <p
              className={`mt-2 text-xs ${
                uploadStatus.type === "loading"
                  ? "text-[#4a6cf7]"
                  : uploadStatus.type === "success"
                    ? "text-emerald-600"
                    : "text-red-500"
              }`}
              style={{ animation: "fadeIn 0.2s ease-out" }}
            >
              {uploadStatus.type === "loading" && (
                <span className="inline-block mr-1 animate-spin">⟳</span>
              )}
              {uploadStatus.message}
              {uploadStatus.type === "error" && (
                <button
                  onClick={() => setUploadStatus(null)}
                  className="ml-2 text-stone-400 hover:text-stone-600"
                >
                  关闭
                </button>
              )}
            </p>
          )}

          {/* OCR helper for scanned/screenshot PDF */}
          {ocrCandidate && (
            <div className="mt-2 rounded-xl border border-amber-200/60 bg-amber-50/60 px-3 py-2">
              <p className="text-xs text-amber-700">这份 PDF 的文本层较少，可以对所选页进行 OCR 识别。</p>
              <p className="mt-1 text-[11px] text-amber-700/80">
                检测到该 PDF 共 {ocrCandidate.pageCount} 页。页数越多，OCR 调用次数越多，成本与耗时会增加。
              </p>

              {ocrCandidate.pageCount > 1 && (
                <div className="mt-2 flex items-center gap-3 text-xs text-amber-800">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name="ocrPageLimit"
                      checked={ocrPageLimit === 1}
                      onChange={() => setOcrPageLimit(1)}
                    />
                    仅识别第 1 页（更快）
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name="ocrPageLimit"
                      checked={ocrPageLimit === 3}
                      onChange={() => setOcrPageLimit(3)}
                    />
                    识别前 3 页（更完整/成本更高）
                  </label>
                </div>
              )}
              <button
                type="button"
                onClick={handleTryOcr}
                disabled={ocrBusy}
                className="mt-2 rounded-lg bg-[#1a1a2e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#111126] disabled:opacity-50"
              >
                {ocrBusy
                  ? "OCR 识别中…"
                  : `尝试 OCR 提取（${ocrPageLimit === 3 ? "前 3 页" : "第 1 页"}）`}
              </button>
              <p className="mt-1.5 text-[11px] text-amber-700/80">
                OCR 会将所选页截图发送到你配置的模型服务。请确认该服务支持图像识别。
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onAnalyze(text)}
              disabled={!text.trim()}
              className="rounded-xl bg-[#4a6cf7] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#3b5de7] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              开始分析
            </button>
            <button
              onClick={() => setText(SAMPLE_INPUT_CN)}
              className="rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-600 shadow-sm transition-all hover:bg-stone-50 hover:shadow-md active:scale-[0.98]"
            >
              填入中文示例
            </button>
            <button
              onClick={() => setText(SAMPLE_INPUT_EN)}
              className="rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-600 shadow-sm transition-all hover:bg-stone-50 hover:shadow-md active:scale-[0.98]"
            >
              English Sample
            </button>
            {text && (
              <button
                onClick={() => {
                  setText("");
                  setUploadStatus(null);
                }}
                className="text-sm text-stone-400 hover:text-stone-600 transition-colors"
              >
                清空
              </button>
            )}
          </div>
        </section>

        {/* Disclaimer */}
        <p className="mt-10 text-xs leading-relaxed text-stone-400">
          结果由 AI 生成，仅作为参考起点。所有提取项均需人工确认后再推进。
        </p>
      </div>
    </main>
  );
}
