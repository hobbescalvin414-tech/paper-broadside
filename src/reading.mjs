// Optional labels live inside the existing eight-section submission format.
export function splitBrief(summary) {
  const parts = summary
    .trim()
    .match(
      /^研究任务[：:]\s*(.+?)\s*核查观察[：:]\s*(.+?)\s*可能影响[：:]\s*(.+)$/su,
    );
  if (!parts || parts.slice(1).some((part) => !part.trim())) return null;
  return {
    task: parts[1].trim(),
    observation: parts[2].trim(),
    impact: parts[3].trim(),
  };
}

// Terms describe tasks, never findings. Legacy evidence stays verbatim.
const terms = [
  ["POPE", "图像问答", "模型看到一张图，判断指定物体是否在图中。"],
  [
    "IFEval",
    "指令遵循",
    "用程序逐条检查模型回答是否满足题目要求，例如字数、重复次数和指定格式。",
  ],
  [
    "智能体能完成",
    "家务任务",
    "智能体是接收指令、在模拟环境中执行动作的软件。一次家务可能包含多个要求。",
  ],
  [
    "Kitchen",
    "厨房操作",
    "研究比较机器人在厨房操作中的表现，提升幅度取决于用作比较的起始成绩。",
  ],
  [
    "按语言指令操作",
    "机器人操作",
    "给机器人一条指令，让它依次按下指定颜色的按钮。",
  ],
  [
    "VisualWebArena",
    "网页操作",
    "让 AI 看网页完成任务，遇到做不了的任务时需要说明原因。",
  ],
  [
    "WebArena",
    "网页操作",
    "让 AI 在网站上完成指定操作。合并请求是开发者提出的代码改动，网址中的筛选条件决定列出哪些请求。",
  ],
  [
    "τ-bench",
    "模拟客服",
    "让 AI 扮演客服处理用户请求，程序根据任务要求检查处理结果。",
  ],
  [
    "高频词",
    "长文本理解",
    "把很多词放进一段长文本，让模型找出出现次数最多的词。这里比较的是找回的目标词占比。",
  ],
  [
    "Diffusion Policy",
    "机器人操作",
    "研究比较机器人从观察中学习动作的效果。不同任务和对照方法的选择会改变综合成绩。",
  ],
  [
    "BBH",
    "推理测试",
    "用一组不同类型的题目测试模型推理能力。对照时要检查题面和备选答案本身提供的线索。",
  ],
  [
    "MMLU",
    "多学科考试",
    "模型回答不同学科的选择题。汇总时要核对实际参与计分的题目。",
  ],
  [
    "HumanEval",
    "编程测试",
    "模型根据题目说明编写程序，自动测试把运行结果与预期输出进行对照。",
  ],
  [
    "ScienceQA",
    "科学问答",
    "用科学问题测试模型，评分时要把模型的文字回答对应到选项。",
  ],
  ["VQA", "图像问答", "模型根据图片回答问题，程序将回答与人工参考答案比较。"],
  ["起身实验", "机器人起身", "研究评估机器人能否站起来并保持平衡。"],
  [
    "坐下任务",
    "机器人坐下",
    "研究比较机器人在不同环境中完成坐下动作的成功率。",
  ],
  ["相关系数", "统计分析", "相关系数用于描述两列数值的变化有多一致。"],
  [
    "异常检测",
    "异常检测",
    "在连续数据中标出异常时段，分别统计找到的异常和误报。",
  ],
  ["用标注训练", "数据标注", "标注是给样本配上答案或类别，供训练或评分使用。"],
  ["复述", "指令遵循", "按要求重复给定内容，检查回答能否同时满足所有限制。"],
  [
    "视频题",
    "视频理解",
    "模型根据视频回答问题。复核时可比较题目内容和选项排列分别提供了哪些线索。",
  ],
  ["排序题", "顺序判断", "从不同顺序的候选项中选出符合原始内容的一项。"],
  [
    "提取到选项",
    "答案提取",
    "模型会写出一段回答，评分前要先从文字中读出它最后选择的答案。",
  ],
  [
    "EvaLearn",
    "连续答题",
    "评测跟踪一连串回答，判断模型在什么时候开始掌握某种解法。",
  ],
  [
    "验证者",
    "标注复核",
    "验证者负责核对已有标注，复核人数要排除重复编号和撰写者本人。",
  ],
  [
    "MATH",
    "数学判分",
    "程序判断两个数学表达式是否等价，也就是写法不同但值相同。",
  ],
  [
    "警告",
    "提醒时机",
    "研究区分发出提醒和收到提醒的时间，检查接收者能否在决策前看到警告。",
  ],
  [
    "CIFAR-100",
    "图像分类",
    "模型把图片归入一百种类别，研究比较不同网络的分类成绩和计算量。",
  ],
  ["GSM8K", "数学问答", "模型解答数学应用题，评分程序对照参考答案计算正确率。"],
  [
    "检测异常",
    "异常检测",
    "程序遇到异常情况就发出警报。比较结果时要同时看漏报和误报。",
  ],
  [
    "F1",
    "答案匹配",
    "F1 综合考虑回答里有多少内容正确，以及参考答案有多少内容被答到。",
  ],
];
const concepts = [
  [
    /颜色|位置规律|词位规律|猜答案|题号交替|不看图|物体名猜/,
    "如果只靠题面线索也能得分，就需要用改变这些线索的对照实验来区分解题策略。",
  ],
  [
    /评分器|判题|判分|打分|评分程序|严格检查/,
    "评分程序按预设规则把回答或操作换算成分数。解释成绩时，要区分程序接受的结果和任务要求的结果。",
  ],
  [
    /平均|排名|提升|成功率|成功次数/,
    "比较成绩前要核对分母和权重。少量样本组成的一组，在按组平均时可能和大组占同样的比重。",
  ],
  [
    /提取|出现次数|评分|得分|计分|判定|给分|检查字母|严格要求/,
    "判分规则会影响哪些回答被接受。复核时可以固定回答，只改变一条规则再对照结果。",
  ],
  [
    /验证成绩|存档|题量|测试题|示范|作例子/,
    "先核对哪些题进入了统计，再解释总分。特别留意重复出现的题和缺少记录的题。",
  ],
  [
    /选项|答案|答对|测试题|题库/,
    "对照题目排列、答案标注和计分方法，有助于分清分数变化来自模型回答还是评测流程。",
  ],
];
export function readingGuide(guide, c) {
  const brief = splitBrief(guide.summary);
  if (brief && !/[?？]$/.test(guide.headline)) return { ...guide, ...brief };
  if (brief)
    return {
      ...guide,
      ...brief,
      originalHeadline: guide.headline,
      headline: brief.observation.replace(/。$/, ""),
    };
  if (c.scope !== "泛 AI") return guide;
  const term =
    terms.find(([word]) => guide.summary.includes(word)) ??
    terms.find(([word]) => c.claim?.includes(word));
  const [first, ...rest] = guide.summary.split("。");
  const question = /[?？]$/.test(guide.headline);
  // A short fragment or a dependent clause is not a standalone heading.
  const useLead =
    question &&
    first.length >= 14 &&
    first.length <= 50 &&
    !/^(?:若|假设|公开程序还)|[?？]/.test(first);
  return {
    ...guide,
    headline: !question
      ? guide.headline
      : useLead
        ? first
        : (term?.[1] || c.category) + "的评测复核",
    originalHeadline: guide.headline,
    observation: useLead ? rest.join("。") : guide.summary,
    task: term?.[2],
    topic: term?.[1],
    context: concepts.find(([pattern]) => pattern.test(guide.summary))?.[1],
  };
}
