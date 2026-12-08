interface OcrConfig {
  apiKey: string;
  baseUrl: string;
  model?: string;
}

function readOcrContent(content: unknown): string {
  const raw = Array.isArray(content)
    ? content.map((part) => typeof part === "string" ? part : part?.text ?? "").join("\n")
    : typeof content === "string" ? content : "";
  const trimmed = raw.trim();
  const json = trimmed.match(/\{[\s\S]*\}/)?.[0];
  if (json) {
    try {
      const parsed = JSON.parse(json);
      if (typeof parsed.text === "string") return parsed.text.trim();
    } catch {
      // Some vision models return a plain transcript containing braces.
    }
  }
  return trimmed;
}

export async function recognizePage(imageDataUrl: string, { apiKey, baseUrl, model }: OcrConfig) {
  const endpoint = new URL(baseUrl.replace(/\/+$/, "") + "/chat/completions");
  const isDashScope = /^dashscope(?:-[a-z0-9-]+)?\.aliyuncs\.com$/.test(endpoint.hostname);
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: isDashScope || !model ? "qwen-vl-ocr-latest" : model,
      messages: [{
        role: "user",
        content: [
          { type: "image_url", image_url: { url: imageDataUrl } },
          { type: "text", text: 'Extract ALL text from the image. Return ONLY valid JSON: {"text": "..."}. Preserve line breaks.' },
        ],
      }],
      temperature: 0,
    }),
  });
  if (!response.ok) {
    throw new Error(`OCR 服务返回 HTTP ${response.status}，请检查 Key、额度及模型的图像识别能力`);
  }
  const data = await response.json();
  const text = readOcrContent(data?.choices?.[0]?.message?.content);
  if (!text) throw new Error("OCR 未识别到文本");
  return text;
}
