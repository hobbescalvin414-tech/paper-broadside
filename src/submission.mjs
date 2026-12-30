// The web form and repository check use the same reader-facing contract.
export const fields = [
  ["一句话标题", 50, "用陈述句写清任务、条件和发现。避免只写论文缩写。"],
  [
    "一分钟读懂",
    240,
    "研究任务：举例说明输入和预期结果，解释缩写。\n核查观察：写明对照、数字来源和分母。\n可能影响：说明在什么条件下会影响对成绩的理解。",
  ],
  ["原说法", 180, "保留版本和成立条件，用自己的话复述原文。"],
  ["动手核对", 200, "请读者看哪里、改什么或算哪一步？写出具体输入和操作。"],
  ["核对结果", 180, "点击揭晓后看到的具体观察。说明是实测、复算还是模拟。"],
  ["证据边界", 180, "列出其他解释、待验证事项和能推翻推断的证据。"],
  ["来源定位", 400, "公开 HTTPS 链接，加上版本和页码、表号或代码行号。"],
  [
    "调查记录",
    0,
    "技术方法、原始材料、复核步骤、反例、AI 参与和利益关系。可分小节。",
  ],
];
export function parseSubmission(md) {
  const clean = md.replace(/\r/g, "").replace(/<!--[\s\S]*?-->/g, "");
  const sections = [...clean.matchAll(/^## +(.+?) *$/gm)];
  const result = {};
  let last = -1;
  for (const [key, max] of fields) {
    const index = sections.findIndex((m) => m[1] === key);
    if (index <= last || sections.filter((m) => m[1] === key).length !== 1)
      throw Error("请按模板顺序填写唯一的二级标题「" + key + "」");
    const value = clean
      .slice(
        sections[index].index + sections[index][0].length,
        sections[index + 1]?.index,
      )
      .trim();
    if (
      !value ||
      /^(示例|暂无|略|同上|待填.*|TODO.*|N\/A|无|见附件|占位.*)$/i.test(value)
    )
      throw Error("请补充「" + key + "」的实际内容");
    if (max && ([...value].length > max || /^#|^\x60\x60\x60/m.test(value)))
      throw Error(key + "应为 " + max + " 字以内的普通文字");
    result[key] = value;
    last = index;
  }
  if (result.原说法 === result.核对结果 || result.动手核对 === result.核对结果)
    throw Error("请分开描述原说法、操作和核对结果");
  const url = result.来源定位.match(/https:\/\/[^\s<>，。；]+/u)?.[0];
  if (!url || !URL.canParse(url) || !result.来源定位.replace(url, "").trim())
    throw Error("来源定位需含 HTTPS 链接和原文位置，请用空格分隔");
  return result;
}
export function evidenceSpec(entry, attribution = "") {
  const { 调查记录, images = [], ...copy } = entry;
  return {
    root: "evidence",
    state: { step: 0 },
    elements: {
      evidence: {
        type: "Evidence",
        props: { ...copy, images, attribution, step: { $bindState: "/step" } },
        children: [],
      },
    },
  };
}
