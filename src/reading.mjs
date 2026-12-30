// Parse only the three explicit labels in the existing eight-section format.
function splitBrief(summary) {
  if (typeof summary !== "string") return null;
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

// Registration and submission preview share this contract. Only explicit
// labels are parsed. An editor supplies the fields for unstructured originals.
export function submissionBrief(entry) {
  const parts = splitBrief(entry.一分钟读懂);
  if (!parts) return null;
  return { headline: entry.一句话标题, ...parts, limit: entry.证据边界 };
}

export function validateBrief(brief) {
  for (const field of ["headline", "task", "observation", "impact", "limit"]) {
    if (typeof brief?.[field] !== "string" || !brief[field].trim())
      throw Error("导读缺少字段 " + field);
  }
  const { headline, task, observation, impact, limit } = brief;
  if (/[?？\r\n]/.test(headline) || [...headline].length > 50)
    throw Error("请用 50 字以内的陈述句写明调查发现");
  if (headline.replace(/。$/, "") === task.replace(/。$/, ""))
    throw Error("标题应说明核查发现，不能照抄研究任务");
  if ([...limit].length > 180) throw Error("证据边界超过 180 字");
  const summary = [task, observation, impact].join("\n");
  if ([...summary].length > 240) throw Error("导读超过 240 字");
  return { headline, task, observation, impact, limit, summary };
}
