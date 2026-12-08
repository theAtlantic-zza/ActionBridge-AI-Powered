import { MOCK_RESULT_CN, MOCK_RESULT_EN } from "./mock-result";
import { SAMPLE_INPUT_CN, SAMPLE_INPUT_EN } from "./sample-data";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt";
import type { AnalysisResult, Confidence } from "./types";

export interface ApiConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export const DEFAULT_CONFIG: ApiConfig = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
};

export interface AnalysisResponse {
  result: AnalysisResult;
  mock: boolean;
  mockMatchesSample?: boolean;
}

export class AnalysisError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

function analysisMeta(text: string): AnalysisResult["meta"] {
  return {
    inputWordCount: text.trim().split(/\s+/).length,
    analyzedAt: new Date().toISOString(),
  };
}

export function demoAnalysis(text: string, allowUnmatched = false): AnalysisResponse {
  const trimmed = text.trim();
  const chineseSample = trimmed === SAMPLE_INPUT_CN.trim();
  const matches = chineseSample || trimmed === SAMPLE_INPUT_EN.trim();
  if (!matches && !allowUnmatched) {
    throw new AnalysisError("分析自己的讨论需要配置 API Key。也可以直接体验内置示例。", 400);
  }
  const result = structuredClone(chineseSample ? MOCK_RESULT_CN : MOCK_RESULT_EN);
  result.meta = analysisMeta(text);
  return { result, mock: true, mockMatchesSample: matches };
}

type AnalyzePayload = {
  tasks?: unknown;
  actionItems?: unknown;
  pendingConfirmations?: unknown;
  openQuestions?: unknown;
  risks?: unknown;
  nextSteps?: unknown;
};

function buildErrorMessage(status: number, body: string): string {
  if (status === 401 || status === 403) {
    return "API Key 无效或无调用权限，请检查密钥和模型权限";
  }
  if (status === 404) {
    return "模型接口地址不可用，请检查 Base URL 是否正确";
  }
  if (status === 429) {
    return "调用频率过高或额度不足，请稍后重试";
  }
  if (status === 400 && /model/i.test(body)) {
    return "模型名无效，请检查 Model 配置（例如 qwen-plus / qwen-max）";
  }
  return "AI 服务调用失败，请稍后重试";
}

function tryExtractJsonObject(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) return trimmed;

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced?.[1]) {
    const candidate = fenced[1].trim();
    if (candidate.startsWith("{") && candidate.endsWith("}")) return candidate;
  }

  const first = trimmed.indexOf("{");
  const last = trimmed.lastIndexOf("}");
  if (first >= 0 && last > first) {
    return trimmed.slice(first, last + 1);
  }
  return null;
}

function normalizeContent(rawContent: unknown): string {
  // OpenAI-compatible providers may return content as:
  // 1) string
  // 2) array of content parts: [{ type: "text", text: "..." }]
  if (typeof rawContent === "string") return rawContent;
  if (Array.isArray(rawContent)) {
    return rawContent
      .map((p) => {
        if (typeof p === "string") return p;
        if (p && typeof p === "object" && "text" in p) {
          const text = (p as { text?: unknown }).text;
          return typeof text === "string" ? text : "";
        }
        return "";
      })
      .join("\n")
      .trim();
  }
  return "";
}

function invalidResult(): never {
  throw new AnalysisError("AI 返回的提取项格式异常，请重试或更换模型", 502);
}

function requiredText(value: unknown): string {
  return typeof value === "string" && value.trim() ? value.trim() : invalidResult();
}

function optionalText(value: unknown): string | null {
  if (value == null) return null;
  return typeof value === "string" ? value.trim() || null : invalidResult();
}

function isLevel(value: unknown): value is Confidence {
  return value === "high" || value === "medium" || value === "low";
}

type ModelItem = Record<string, unknown>;

function readItems<T extends object>(
  value: unknown,
  prefix: string,
  fields: (item: ModelItem) => T,
) {
  if (value == null) return [];
  if (!Array.isArray(value)) return invalidResult();
  return value.map((item: ModelItem, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return invalidResult();
    return {
      ...fields(item),
      id: typeof item.id === "string" && item.id.trim() ? item.id : prefix + (index + 1),
      description: requiredText(item.description),
      sourceExcerpt: requiredText(item.sourceExcerpt),
      confidence: isLevel(item.confidence) ? item.confidence : "low" as const,
      confirmed: false,
    };
  });
}

async function callChatCompletions(config: ApiConfig, text: string, withResponseFormat: boolean) {
  const body: Record<string, unknown> = {
    model: config.model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(text) },
    ],
    temperature: 0.3,
  };
  if (withResponseFormat) {
    body.response_format = { type: "json_object" };
  }

  return fetch(`${config.baseUrl.replace(/\/+$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(body),
  });
}

export async function analyzeDiscussion(
  text: string,
  config: ApiConfig,
  allowUnmatchedDemo = false,
): Promise<AnalysisResponse> {
  if (typeof text !== "string" || text.trim().length < 20) {
    throw new AnalysisError("请输入至少 20 个字符的讨论内容", 400);
  }
  if (!config.apiKey) return demoAnalysis(text, allowUnmatchedDemo);

  let response = await callChatCompletions(config, text, true);
  if (!response.ok) {
    let body = await response.text();
    if (response.status === 400 && /response_format|json_object|unsupported|invalid_parameter/i.test(body)) {
      response = await callChatCompletions(config, text, false);
      if (!response.ok) body = await response.text();
    }
    if (!response.ok) throw new AnalysisError(buildErrorMessage(response.status, body), 502);
  }

  const data = await response.json().catch(() => null);
  const content = normalizeContent(data?.choices?.[0]?.message?.content);
  if (!content) throw new AnalysisError("AI 返回内容为空或响应格式异常", 502);

  let parsed: AnalyzePayload;
  try {
    const json = tryExtractJsonObject(content);
    if (!json) throw new Error();
    parsed = JSON.parse(json);
  } catch {
    throw new AnalysisError("AI 返回格式异常，请重试或更换模型", 502);
  }

  const tasks = parsed.tasks ?? parsed.actionItems;
  const questions = parsed.pendingConfirmations ?? parsed.openQuestions;
  if (![tasks, questions, parsed.risks, parsed.nextSteps].some(Array.isArray)) {
    return invalidResult();
  }
  return {
    mock: false,
    result: {
      tasks: readItems(tasks, "t", (item) => ({
        owner: optionalText(item.owner),
        deadline: optionalText(item.deadline),
      })),
      pendingConfirmations: readItems(questions, "c", (item) => ({
        relatedTo: optionalText(item.relatedTo),
      })),
      risks: readItems(parsed.risks, "r", (item) => ({
        impact: requiredText(item.impact),
      })),
      nextSteps: readItems(parsed.nextSteps, "n", (item) => ({
        owner: optionalText(item.owner),
        priority: isLevel(item.priority) ? item.priority : invalidResult(),
      })),
      meta: analysisMeta(text),
    },
  };
}
