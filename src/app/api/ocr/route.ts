import { NextRequest, NextResponse } from "next/server";
import { recognizePage } from "@/lib/ocr";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { imageDataUrl, apiKey, baseUrl, model } = await req.json();
    if (typeof apiKey !== "string" || !apiKey.trim()) {
      return NextResponse.json({ error: "未配置 OCR Key，请先在右上角填写 API Key" }, { status: 400 });
    }
    if (typeof baseUrl !== "string" || !baseUrl.trim()) {
      return NextResponse.json({ error: "未配置 Base URL" }, { status: 400 });
    }
    if (typeof imageDataUrl !== "string" || !imageDataUrl.startsWith("data:image/")) {
      return NextResponse.json({ error: "未收到图片数据" }, { status: 400 });
    }

    const text = await recognizePage(imageDataUrl, { apiKey, baseUrl, model });
    return NextResponse.json({ text });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "OCR 过程中出现错误，请重试",
    }, { status: 502 });
  }
}
