import type { AnalysisResult, TaskItem } from "./types";

function reviewStatus(confirmed: boolean): string {
  return confirmed ? "已核对" : "待核对";
}

function appendEvidence(lines: string[], item: Pick<TaskItem, "confirmed" | "sourceExcerpt">) {
  lines.push(`  - 核对状态：${reviewStatus(item.confirmed)}`);
  lines.push(`  - 原文：${item.sourceExcerpt?.replace(/\n/g, "\n    ") || "未提供"}`);
}

export function exportAsMarkdown(result: AnalysisResult, source: string): string {
  const lines: string[] = [
    "# 会后跟进清单",
    "",
    `${source} · ${new Date(result.meta.analyzedAt).toLocaleString("zh-CN")}`,
    "",
  ];

  if (result.tasks.length > 0) {
    lines.push("## Action Items（任务项）", "");
    for (const t of result.tasks) {
      lines.push(`- **${t.description}**`);
      lines.push(`  - 负责人：${t.owner ?? "待指定"}`);
      lines.push(`  - 截止：${t.deadline ?? "待定"}`);
      if (t.confidence !== "high") lines.push(`  - 置信度：${t.confidence}`);
      appendEvidence(lines, t);
    }
    lines.push("");
  }

  if (result.pendingConfirmations.length > 0) {
    lines.push("## Open Questions（待确认事项）", "");
    for (const c of result.pendingConfirmations) {
      lines.push(`- ${c.description}`);
      if (c.relatedTo) lines.push(`  - 关联：${c.relatedTo}`);
      appendEvidence(lines, c);
    }
    lines.push("");
  }

  if (result.risks.length > 0) {
    lines.push("## Risks（风险）", "");
    for (const r of result.risks) {
      lines.push(`- **${r.description}**`);
      lines.push(`  - 潜在影响：${r.impact}`);
      appendEvidence(lines, r);
    }
    lines.push("");
  }

  if (result.nextSteps.length > 0) {
    lines.push("## Next Steps（下一步建议）", "");
    for (const n of result.nextSteps) {
      lines.push(`- ${n.description}`);
      lines.push(`  - 负责人：${n.owner ?? "待指定"}`);
      lines.push(`  - 建议优先级：${n.priority}`);
      appendEvidence(lines, n);
    }
    lines.push("");
  }

  return lines.join("\n");
}

export function exportTasksAsCsv(result: AnalysisResult, source: string): string {
  const header = "描述,负责人,截止时间,置信度,核对状态,依据原文,结果来源";
  const rows = result.tasks.map((t) => {
    const cells = [
      t.description,
      t.owner ?? "待指定",
      t.deadline ?? "待定",
      t.confidence,
      reviewStatus(t.confirmed),
      t.sourceExcerpt || "未提供",
      source,
    ];
    return cells.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",");
  });
  return [header, ...rows].join("\r\n");
}

export function downloadFile(content: string, filename: string) {
  const isCsv = filename.endsWith(".csv");
  const blob = new Blob([isCsv ? "\uFEFF" : "", content], {
    type: isCsv ? "text/csv;charset=utf-8" : "text/markdown;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
