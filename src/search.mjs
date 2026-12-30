// Search the published values without indexing JSON property names.
export function searchText(record) {
  const values = new Set();
  function collect(value) {
    if (value == null) return;
    if (typeof value === "object") Object.values(value).forEach(collect);
    else values.add(String(value).toLowerCase());
  }
  collect(record);
  return [...values].join("\n");
}

export function normalizeQuery(value) {
  const raw = value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//, "");
  const arxiv = raw.match(
    /^(?:(?:https?:\/\/)?(?:www\.)?arxiv\.org\/(?:abs|pdf|html)\/|arxiv:\s*|10\.48550\/arxiv\.)?(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?\/?(?:[?#].*)?$/,
  );
  return arxiv?.[1] ?? raw;
}
