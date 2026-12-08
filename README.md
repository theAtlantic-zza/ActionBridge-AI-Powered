<!-- 顶部 banner -->
<div align="center">

# 🌉 ActionBridge

<p>
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=18&duration=2800&pause=900&color=0EA5E9&center=true&vCenter=true&width=600&lines=Turn+messy+team+discussions+into+executable+follow-up;%E4%BC%9A%E5%BC%80%E5%AE%8C%E4%BA%86%2C+%E6%89%A7%E8%A1%8C%E6%B2%A1%E5%BC%80%E5%A7%8B+%E2%80%94+%E5%A1%AB%E8%A1%A5%E8%BF%99%E4%B8%AA%E6%96%AD%E5%B1%82;%E2%9C%85+Action+%C2%B7+%E2%9D%93+Question+%C2%B7+%E2%9A%A0%EF%B8%8F+Risk+%C2%B7+%E2%96%B6+Next+Step" alt="Typing animation" />
</p>

**AI execution closure assistant for small teams**
**讨论之后的执行收口闭环 · 不是会议摘要，而是把"聊完了"变成"可以分派的清单"**

<p>
  <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js-16-000?style=for-the-badge&logo=nextdotjs&logoColor=white"/></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white"/></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white"/></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black"/></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge"/></a>
</p>

[**🌐 在线体验 ActionBridge**](https://theatlantic-zza.github.io/ActionBridge-AI-Powered/) · [**🚀 Quick Start**](#-quick-start) · [**📋 Schema**](#-extraction-schema) · [**🎯 Design Decisions**](#-design-decisions)

</div>

---

## 🎯 Why ActionBridge?

> **Meetings end. Execution doesn't start.**

每个团队都有这个问题——讨论结束后，大家**以为**听懂了，
但实际上：任务没分配、截止没确认、风险提了就忘，
一周后才发现："我以为你在做。"

**ActionBridge 解决的就是这个断层。**

| ❌ 不是 | ✅ 是 |
|---|---|
| 会议摘要工具 | **执行收口助手** |
| 笔记应用 | "聊完了" → "可以执行"之间的那一步 |
| 协同平台 | 单次使用，粘贴 → 提取 → 审核 → 导出 |

---

## 📸 Screenshots

| Overview | Input | Result |
|---|---|---|
| ![Overview](public/screenshots/actionbridge-overview.png) | ![Input](public/screenshots/actionbridge-input.png) | ![Result](public/screenshots/actionbridge-result.png) |

> One flow, three moments: **Paste/upload** discussion → **Extract** actionable follow-ups → **Review & export** a checklist your team can execute.

---

## ✨ Core Features

<table>
<tr>
<td width="50%" valign="top">

### 📋 Structured Extraction
Paste meeting notes, Slack threads, or Zoom transcripts. AI extracts 4 categories:
- **Action Items** — tasks with owners + deadlines
- **Open Questions** — agreed but not formally confirmed
- **Risks** — blockers and dependencies
- **Next Steps** — recommended immediate actions

### 🔍 Evidence-Based
Every extracted item cites the original text.
**No guessing** — verify each item traces back to what was actually said.

</td>
<td width="50%" valign="top">

### 🤝 Human-in-the-Loop
- **Confidence marking** (High / Medium / Low)
- **"待指定"** placeholder when AI can't determine owner/deadline
- **Inline editing** on every field
- **Confirm checkbox** + pre-export review hints

### 📤 Export & Share
- One-click **copy** for group chat
- Download **Markdown** follow-up checklist
- Download **CSV** for spreadsheets / Jira

</td>
</tr>
</table>

### 🔑 BYOK / Mock Mode
点击 **体验中文示例** 即可用预设结果体验完整的审阅和导出流程。要分析自己的讨论，可在右上角配置个人 API Key、Base URL 和模型。Pages 版从浏览器直接请求所配置的服务，服务端点需支持浏览器跨域请求。

---

## 🚀 Quick Start

[打开 GitHub Pages 演示](https://theatlantic-zza.github.io/ActionBridge-AI-Powered/)，选择 **体验中文示例**。对照条目下的原话，核对负责人和期限，再复制清单或导出 Markdown / CSV。也可以在输入区选择英文示例、粘贴自己的讨论，或上传 TXT、Markdown、PDF。[下载示例 PDF](https://raw.githubusercontent.com/theAtlantic-zza/ActionBridge-AI-Powered/main/test-data/actionbridge-test.pdf)

本地运行（推荐 Node.js 22.13 或更高的 LTS 版本）：

```bash
git clone https://github.com/theAtlantic-zza/ActionBridge-AI-Powered.git
cd ActionBridge-AI-Powered
npm ci
npm run dev
```

打开 `http://localhost:3000`。本地服务保留原有 Next.js 分析、PDF 提取与 OCR 接口。

**发布和验证。** `npm run build` 构建 Node.js 服务，`npm run build:pages` 将同一个界面导出到 `out/`。Pages 默认挂载在 `/ActionBridge-AI-Powered/`。发布时将整个 `out/`（含 `.nojekyll`）放到 `gh-pages` 分支根目录。验证时，从首页进入中文示例，展开原文，修改一项负责人，核对并导出，检查导出内容是否采用修改后的值。

<details>
<summary><b>🔧 Optional: connect your own model</b></summary>

**In-browser:** Click the 🔑 **API Key** button in the top-right corner.

**Node.js 服务端配置**：在本地 `.env.local` 中配置服务密钥。Pages 只使用访客自行设置的密钥。

```env
OPENAI_API_KEY=sk-your-key
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-5.4-pro
```

分析使用 OpenAI 兼容的 Chat Completions 接口。扫描 PDF 的 OCR 在百炼使用 `qwen-vl-ocr-latest`。其他兼容端点需选择可读图的模型。

</details>

---

## 📋 Extraction Schema

<details>
<summary><b>Click to expand TypeScript schema and design rationale</b></summary>

ActionBridge asks the model for a fixed, reviewable structure.
The UI is built around **explicit missing fields** (no guessing).

**Conceptual schema (every item):**
- `id` / `text` / `evidence` (source excerpt)
- `confidence` — `high` / `medium` / `low`
- `needsReview` — `true` when uncertain or incomplete

**Implementation (TypeScript):**

```ts
type Confidence = "high" | "medium" | "low";

type BaseItem = {
  id: string;
  description: string;
  sourceExcerpt: string;
  confidence: Confidence;
  confirmed: boolean;
};

type TaskItem         = BaseItem & { owner: string | null; deadline: string | null };
type ConfirmationItem = BaseItem & { relatedTo: string | null };
type RiskItem         = BaseItem & { impact: string };
type NextStepItem     = BaseItem & { owner: string | null; priority: "high" | "medium" | "low" };
```

**Design constraint:** missing `owner/deadline` stays explicit (`"待指定"` in UI) instead of being guessed.

</details>

---

## 🎯 Design Decisions

These are intentional product choices, not shortcuts.

| Decision | Why |
|---|---|
| **Evidence on every item** | Verify, don't blindly trust. |
| **Confidence marking** | Surface what AI is uncertain about. |
| **Human-in-the-loop** | AI proposes, humans decide. |
| **Explicit "待指定" placeholder** | AI admits when it doesn't know. |
| **Pre-export review hints** | Nudge users to confirm before sharing. |
| **No history, no accounts** | Single-use by design. |
| **Mock mode = real flow** | Demo experience identical to real one. |

<details>
<summary><b>🎬 Example Workflow（点击展开示例）</b></summary>

### 中文示例节选

> 赵凯：还有个风险，测试那边小林下周一才从另一个项目释放出来，如果我们周三上线，测试时间只有两天，挺紧的。
>
> 李明：这个确实是问题。我跟测试负责人聊一下能不能提前安排。实在不行就把上线时间推到周五，质量不能砍。

审核时，可以用这两句原话核对三件事：

- **行动项**由李明跟测试负责人协调。对话中没有约定这件事的截止时间。
- **风险**是周三上线时可能只剩两天测试时间。
- **待确认**的是上线日期。推迟到周五是备选方案。

</details>

<details>
<summary><b>🧭 Why no voice / real-time transcription</b></summary>

Not because it's technically hard — but because it **changes the product's center of gravity**.

- This product focuses on **post-discussion execution closure**: review, evidence, confirmation, export.
- Real-time transcription shifts priority to **content capture** (latency, speaker diarization, integrations, storage, privacy) — a different product entirely.
- For this MVP, the highest ROI is tightening the closure loop via **file input → structured extraction → human review → export**.

</details>

---

## 🛠 Tech Stack & Architecture

| Layer | Tech |
|---|---|
| Framework | **Next.js 16** (App Router) |
| Language | **TypeScript** (strict) |
| Styling | **Tailwind CSS v4** |
| UI | **React 19**, hand-built components |
| AI | OpenAI-compatible API + structured JSON output |
| Export | Markdown, CSV |
| Deployment | GitHub Pages static export · Next.js Node server |

```
Input Phase ─→ Analyzing Phase ─→ Result Phase
(paste text)   (AI extraction)     (review, edit, confirm, export)
     │              │                    │
     ▼              ▼                    ▼
input-view     analyzing-view       result-view
                    │                ├── result-section (×4, color-coded)
                    ▼                ├── result-item (editable cards)
              Model call             └── export toolbar
              ├── Pages: browser → configured model
              ├── Node: API route → configured model
              └── Built-in examples: preset results
```

<details>
<summary><b>🗂 Project structure</b></summary>

```
src/
├── app/
│   ├── api/analyze/route.ts   → Analysis endpoint (LLM + mock fallback)
│   ├── page.tsx               → Single-page phase orchestrator
│   └── layout.tsx             → Root layout & metadata
├── components/
│   ├── input-view.tsx         → Input phase with sample buttons
│   ├── analyzing-view.tsx     → Loading state with rotating messages
│   ├── result-view.tsx        → Execution closure dashboard
│   ├── result-section.tsx     → Color-coded section containers
│   ├── result-item.tsx        → Editable item card with evidence
│   └── api-key-panel.tsx      → BYOK API key management
└── lib/
    ├── types.ts               → Core data schema
    ├── prompt.ts              → LLM system prompt design
    ├── mock-result.ts         → Demo data (Chinese + English)
    ├── sample-data.ts         → Sample discussion inputs
    └── export.ts              → Markdown / CSV export
```

</details>

---

## ❓ FAQ

**Is this a meeting summarizer?**
No. Summarizers compress information. ActionBridge extracts *actionable items* — tasks, owners, deadlines, risks — and makes them reviewable and editable.

**What if AI extracts something wrong?**
Every item is editable and shows its source text. Low-confidence items are flagged. The review checkbox records which items you checked. The export panel shows how many are still pending.

**Do I need an API key?**
No. Mock mode provides realistic demo data with the identical flow. Add a key only when you want to analyze your own discussions.

---

## 📄 License

[MIT](./LICENSE) © 2026 theAtlantic-zza

<div align="center">

---

**ActionBridge** — AI extracts, you decide.

If this project is useful, consider giving it a ⭐

</div>
