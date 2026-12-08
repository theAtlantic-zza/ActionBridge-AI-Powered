const isPages = process.env.NEXT_PUBLIC_PAGES_BUILD === "true";

async function openPdf(file: File) {
  // Import only after a file is selected: PDF.js uses browser APIs such as DOMMatrix.
  const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const assets = new URL("pdfjs/", document.baseURI);
  GlobalWorkerOptions.workerSrc = isPages
    ? new URL("pdf.worker.min.mjs", assets).href
    : new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).href;
  return getDocument({
    data: await file.arrayBuffer(),
    ...(isPages && {
      cMapUrl: new URL("cmaps/", assets).href,
      cMapPacked: true,
      standardFontDataUrl: new URL("standard_fonts/", assets).href,
      wasmUrl: new URL("wasm/", assets).href,
    }),
  }).promise;
}

export async function extractPdfText(file: File): Promise<{ text: string; pageCount?: number }> {
  if (!isPages) {
    const form = new FormData();
    form.append("file", file);
    const response = await fetch("/api/extract", { method: "POST", body: form });
    const data = await response.json();
    if (response.ok) return { text: data.text };
    if (response.status !== 422) {
      throw new Error([data.error || "PDF 解析失败", data.detail].filter(Boolean).join(" · "));
    }
    return { text: "" };
  }

  const pdf = await openPdf(file);
  try {
    const pages: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map((item) =>
        "str" in item ? item.str + (item.hasEOL ? "\n" : "") : ""
      ).join("");
      pages.push(text);
      page.cleanup();
    }
    return { text: pages.join("\n\n"), pageCount: pdf.numPages };
  } finally {
    await pdf.destroy();
  }
}

export async function getPdfPageCount(file: File): Promise<number> {
  const pdf = await openPdf(file);
  try {
    return pdf.numPages;
  } finally {
    await pdf.destroy();
  }
}

export async function renderPdfPages(file: File, limit: number): Promise<string[]> {
  const pdf = await openPdf(file);
  try {
    const images: string[] = [];
    for (let i = 1; i <= Math.min(limit, pdf.numPages); i++) {
      const page = await pdf.getPage(i);
      const original = page.getViewport({ scale: 1 });
      const scale = Math.min(2, 2400 / Math.max(original.width, original.height));
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvas, viewport }).promise;
      images.push(canvas.toDataURL("image/png"));
      canvas.width = canvas.height = 0;
      page.cleanup();
    }
    return images;
  } finally {
    await pdf.destroy();
  }
}
