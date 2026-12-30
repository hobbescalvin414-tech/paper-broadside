import { execFileSync } from "node:child_process";
import { data } from "../scripts/check.mjs";
import { filesFor, maxTextBytes } from "./attachments.mjs";

// Only publish registered text blobs from this repository, never arbitrary working-tree files.
export function snapshotRef(url) {
  const match = url.match(
    /^https:\/\/github\.com\/stlin256\/paper-broadside\/blob\/([0-9a-f]{40})\/(submissions\/[^?#]+)(?:[?#].*)?$/,
  );
  if (!match) return;
  try {
    const path = decodeURIComponent(match[2]);
    if (
      !/[\\:\x00-\x1f]/.test(path) &&
      !path.split("/").some((p) => !p || p === ".." || p === ".")
    )
      return match[1] + ":" + path;
  } catch {}
}

export const snapshots = new Map();
for (const e of data.evidence) {
  for (const [index, file] of filesFor(e).entries()) {
    const ref = snapshotRef(file.url);
    if (!ref || file.kind !== "text" || snapshots.has(file.url)) continue;
    try {
      const bytes = execFileSync("git", ["cat-file", "blob", ref], {
        maxBuffer: maxTextBytes,
        stdio: ["ignore", "pipe", "ignore"],
        windowsHide: true,
      });
      const text = new TextDecoder("utf-8", {
        fatal: true,
        ignoreBOM: true,
      }).decode(bytes);
      snapshots.set(file.url, {
        key: e.id + "-" + index + "-" + ref.slice(0, 12),
        text,
      });
    } catch {
      // Shallow clones and missing or oversized blobs can still use the original URL.
    }
  }
}
