import { NextRequest, NextResponse } from "next/server";
import { join, sep } from "node:path";
import { extractDocumentText } from "@/lib/pdf-text";

export const runtime = "nodejs";

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const pdfjsDir = join(process.cwd(), "node_modules", "pdfjs-dist");

export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "未收到文件" }, { status: 400 });
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: "文件超过 5 MB 限制" },
      { status: 413 }
    );
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (!["pdf"].includes(ext)) {
    return NextResponse.json(
      { error: "此接口仅处理 PDF，txt/md 由客户端直接提取" },
      { status: 400 }
    );
  }

  try {
    const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const pdf = await getDocument({
      data: await file.arrayBuffer(),
      cMapUrl: join(pdfjsDir, "cmaps") + sep,
      cMapPacked: true,
      standardFontDataUrl: join(pdfjsDir, "standard_fonts") + sep,
      wasmUrl: join(pdfjsDir, "wasm") + sep,
    }).promise;
    const result = await extractDocumentText(pdf);
    const text = result.text.trim();

    if (!text) {
      return NextResponse.json(
        { error: "PDF 中未提取到文本（可能是扫描件或纯图片 PDF）", pageCount: result.pageCount },
        { status: 422 }
      );
    }

    return NextResponse.json({ text, filename: file.name, pageCount: result.pageCount });
  } catch (e) {
    return NextResponse.json(
      {
        error: "PDF 解析失败",
        detail: e instanceof Error ? e.message : String(e),
      },
      { status: 500 }
    );
  }
}
