import type { PDFDocumentProxy } from "pdfjs-dist";

// Both the browser and Node load one document per upload and release it after extraction.
export async function extractDocumentText(pdf: PDFDocumentProxy) {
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
