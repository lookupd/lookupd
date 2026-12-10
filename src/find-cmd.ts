import type { FindResponse } from "./types.js";

/** Human-readable listing for `lookupd find`. */
export function formatResults(res: FindResponse): string {
  const lines: string[] = [];
  const label =
    res.ranking === "provisional"
      ? "Provisional ranking (no outcome evidence yet)"
      : `Ranking: ${res.ranking}`;
  lines.push(
    `${label} · ${res.results.length} result${res.results.length === 1 ? "" : "s"} · data: Official MCP Registry (CC0) via lookupd`,
  );
  if (res.note) lines.push(`note: ${res.note}`);
  if (res.lookup_id) lines.push(`lookup_id: ${res.lookup_id} (quote it in the outcome report)`);
  res.results.forEach((r, i) => {
    lines.push("");
    lines.push(
      `${i + 1}. ${r.name}${r.title ? ` — ${r.title}` : ""}  [${r.lookupd?.verification ?? "unverified"}]`,
    );
    if (r.description) lines.push(`   ${r.description}`);
    if (r.transports?.length) lines.push(`   transports: ${r.transports.join(", ")}`);
    if (r.matchedTools?.length)
      lines.push(`   tools for this: ${r.matchedTools.map((t) => t.name).join(", ")}`);
    for (const snippet of r.install ?? []) {
      lines.push(`   install (${snippet.label}):`);
      for (const l of snippet.value.split("\n")) lines.push(`     ${l}`);
    }
  });
  const skills = res.skills ?? [];
  if (skills.length > 0) {
    lines.push("", "Agent Skills for the same task (SKILL.md files, ranked apart):");
    skills.forEach((r, i) => {
      lines.push("", `${i + 1}. ${r.name}`);
      if (r.description) lines.push(`   ${r.description}`);
      if (r.websiteUrl) lines.push(`   source: ${r.websiteUrl}`);
      for (const snippet of r.install ?? []) {
        lines.push(`   install (${snippet.label}):`);
        for (const l of snippet.value.split("\n")) lines.push(`     ${l}`);
      }
    });
  }
  return `${lines.join("\n")}\n`;
}
