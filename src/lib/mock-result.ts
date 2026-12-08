import { SAMPLE_INPUT_CN, SAMPLE_INPUT_EN } from "./sample-data";
import type { AnalysisResult } from "./types";

export const MOCK_RESULT_EN: AnalysisResult = {
  tasks: [
    {
      id: "t1",
      description: "Prepare the first draft of the onboarding wireframes.",
      owner: "Jamie",
      deadline: "Tomorrow EOD (estimated)",
      sourceExcerpt:
        "Jamie: Yeah I started but got pulled into the payment bug. I should have a first draft by tomorrow EOD.",
      confidence: "medium",
      confirmed: false,
    },
    {
      id: "t2",
      description: "Write the onboarding copy using the marketing segments.",
      owner: "Sam",
      deadline: null,
      sourceExcerpt:
        "Sam: I can take the copy. But I need the final user segments from marketing.",
      confidence: "high",
      confirmed: false,
    },
    {
      id: "t3",
      description: "Follow up with Priya about the final user segments.",
      owner: "Alex",
      deadline: null,
      sourceExcerpt:
        "Alex: Let me ping Priya. If we don't get that by Thursday we'll just go with what we have from the last round.",
      confidence: "high",
      confirmed: false,
    },
    {
      id: "t4",
      description: "Coordinate the deploy with Dev by arranging a Thursday afternoon check-in.",
      owner: "Jamie",
      deadline: null,
      sourceExcerpt:
        "Jamie, can you coordinate with Dev on the deploy?\n\nJamie: Sure, I'll set up a check-in with them Thursday afternoon.",
      confidence: "high",
      confirmed: false,
    },
  ],
  pendingConfirmations: [
    {
      id: "c1",
      description: "When will the final marketing segments arrive?",
      relatedTo: "Onboarding copy",
      sourceExcerpt:
        "But I need the final user segments from marketing. Priya said she'd send them but I haven't seen anything.",
      confidence: "high",
      confirmed: false,
    },
  ],
  risks: [
    {
      id: "r1",
      description: "Jamie may be pulled away again if the payment bug resurfaces.",
      impact: "The onboarding layout could need a backup.",
      sourceExcerpt:
        "Oh one risk — if the payment bug resurfaces we might lose Jamie again. Let's have a backup plan, maybe Sam can pick up the layout if needed.",
      confidence: "high",
      confirmed: false,
    },
    {
      id: "r2",
      description: "Sam is still waiting for the final user segments.",
      impact: "The copy depends on marketing input.",
      sourceExcerpt:
        "Sam: I can take the copy. But I need the final user segments from marketing. Priya said she'd send them but I haven't seen anything.",
      confidence: "high",
      confirmed: false,
    },
  ],
  nextSteps: [
    {
      id: "n1",
      description: "If Jamie needs cover, give Sam early notice to take over the layout.",
      owner: null,
      priority: "medium",
      sourceExcerpt:
        "Let's have a backup plan, maybe Sam can pick up the layout if needed.\n\nSam: I can do that, just give me a heads up early.",
      confidence: "high",
      confirmed: false,
    },
    {
      id: "n2",
      description: "Aim to have everything in staging by Friday noon for the confirmed Monday demo.",
      owner: null,
      priority: "high",
      sourceExcerpt:
        "Alex: Yes, Monday demo still on. Let's make sure everything's at least in staging by Friday noon.",
      confidence: "high",
      confirmed: false,
    },
    {
      id: "n3",
      description: "Use last round's segments if the final segments have not arrived by Thursday.",
      owner: null,
      priority: "medium",
      sourceExcerpt:
        "Alex: Let me ping Priya. If we don't get that by Thursday we'll just go with what we have from the last round.",
      confidence: "high",
      confirmed: false,
    },
  ],
  meta: {
    inputWordCount: SAMPLE_INPUT_EN.trim().split(/\s+/).length,
    analyzedAt: new Date().toISOString(),
  },
};

export const MOCK_RESULT_CN: AnalysisResult = {
  tasks: [
    {
      id: "t1",
      description: "补齐详情页交互动效，张薇预计还需两天。",
      owner: "张薇",
      deadline: null,
      sourceExcerpt:
        "张薇：UI 这边主要的页面我做完了，但详情页还差交互动效，预计还要两天。",
      confidence: "high",
      confirmed: false,
    },
    {
      id: "t2",
      description: "确认接口文档的进展。",
      owner: "李明",
      deadline: "今天",
      sourceExcerpt:
        "李明：好，那总结一下大家各自盯好自己的部分，我今天把收藏功能和接口文档两件事确认掉。",
      confidence: "high",
      confirmed: false,
    },
    {
      id: "t3",
      description: "确认详情页是否加收藏功能，并给张薇答复。",
      owner: "李明",
      deadline: "今天",
      sourceExcerpt:
        "详情页到底要不要加收藏功能？上次开会说的是先不做，但我看 PRD 里又写了。\n\n李明：这个我确认一下，今天给你答复。",
      confidence: "high",
      confirmed: false,
    },
    {
      id: "t4",
      description: "按周一收到设计稿来排期，争取周二完成开发。",
      owner: "赵凯",
      deadline: "目标周二，取决于周一拿到设计稿",
      sourceExcerpt:
        "赵凯：行，那我这边按周一拿到设计稿来排，争取周二完成开发，给测试留最多时间。",
      confidence: "medium",
      confirmed: false,
    },
    {
      id: "t5",
      description: "与测试负责人沟通，看看能否提前安排测试。",
      owner: "李明",
      deadline: null,
      sourceExcerpt: "李明：这个确实是问题。我跟测试负责人聊一下能不能提前安排。",
      confidence: "high",
      confirmed: false,
    },
  ],
  pendingConfirmations: [
    {
      id: "c1",
      description: "详情页是否加入收藏功能？上次会议的结论和 PRD 不一致。",
      relatedTo: "详情页设计范围",
      sourceExcerpt:
        "张薇：对了，产品那边确认了吗——详情页到底要不要加收藏功能？上次开会说的是先不做，但我看 PRD 里又写了。",
      confidence: "high",
      confirmed: false,
    },
    {
      id: "c2",
      description: "张薇能否在周一交付设计稿？",
      relatedTo: "开发排期",
      sourceExcerpt: "李明：那周一能给到开发吗？赵凯你们开发排期怎么样？",
      confidence: "high",
      confirmed: false,
    },
    {
      id: "c3",
      description: "测试资源若无法提前安排，是否将上线时间推迟到周五？",
      relatedTo: "上线排期",
      sourceExcerpt:
        "李明：这个确实是问题。我跟测试负责人聊一下能不能提前安排。实在不行就把上线时间推到周五，质量不能砍。",
      confidence: "high",
      confirmed: false,
    },
  ],
  risks: [
    {
      id: "r1",
      description: "后端接口文档尚未定稿。",
      impact: "若周五仍未拿到文档，团队计划先用 mock 数据联调。",
      sourceExcerpt:
        "后端接口文档还没定稿，王浩那边说这周才能出。\n\n李明：这个有点卡，我去催一下王浩。如果周五还没出来，咱们就先用 mock 数据做联调，别干等着。",
      confidence: "high",
      confirmed: false,
    },
    {
      id: "r2",
      description: "小林下周一才有空，按周三上线计划只剩两天测试。",
      impact: "测试窗口紧张，可能影响原定上线时间。",
      sourceExcerpt:
        "赵凯：还有个风险，测试那边小林下周一才从另一个项目释放出来，如果我们周三上线，测试时间只有两天，挺紧的。",
      confidence: "high",
      confirmed: false,
    },
  ],
  nextSteps: [
    {
      id: "n1",
      description: "若周五接口文档仍未就绪，先用 mock 数据联调。",
      owner: null,
      priority: "high",
      sourceExcerpt:
        "李明：这个有点卡，我去催一下王浩。如果周五还没出来，咱们就先用 mock 数据做联调，别干等着。",
      confidence: "high",
      confirmed: false,
    },
    {
      id: "n2",
      description: "若决定加入收藏功能，在设计排期里再留一天调整动效。",
      owner: null,
      priority: "medium",
      sourceExcerpt: "张薇：加收藏的话再多一天，UI 不复杂，但动效要调。",
      confidence: "medium",
      confirmed: false,
    },
  ],
  meta: {
    inputWordCount: SAMPLE_INPUT_CN.trim().split(/\s+/).length,
    analyzedAt: new Date().toISOString(),
  },
};

export const MOCK_RESULT = MOCK_RESULT_EN;
