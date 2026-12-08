import { NextRequest, NextResponse } from "next/server";
import { AnalysisError, DEFAULT_CONFIG, analyzeDiscussion } from "@/lib/analysis";

export async function POST(req: NextRequest) {
  try {
    const { text, userApiKey, userBaseUrl, userModel } = await req.json();
    const personalKey = typeof userApiKey === "string" ? userApiKey.trim() : "";
    const config = personalKey
      ? {
          apiKey: personalKey,
          baseUrl: userBaseUrl?.trim() || DEFAULT_CONFIG.baseUrl,
          model: userModel?.trim() || DEFAULT_CONFIG.model,
        }
      : {
          apiKey: process.env.OPENAI_API_KEY || "",
          baseUrl: process.env.OPENAI_BASE_URL || DEFAULT_CONFIG.baseUrl,
          model: process.env.OPENAI_MODEL || DEFAULT_CONFIG.model,
        };

    return NextResponse.json(await analyzeDiscussion(text, config, true));
  } catch (error) {
    if (error instanceof AnalysisError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "分析请求失败，请检查网络和模型接口地址后重试" },
      { status: 502 },
    );
  }
}
