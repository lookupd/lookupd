import { expect, test } from "vitest";
import { formatResults } from "../src/find-cmd.js";
import type { FindResult } from "../src/types.js";

const entry = (over: Partial<FindResult>): FindResult => ({
  name: "io.github.acme/pdf-mcp",
  title: null,
  description: "Reads PDFs",
  kind: "mcp_server",
  status: "active",
  version: "1.0.0",
  repositoryUrl: null,
  websiteUrl: null,
  transports: ["stdio"],
  install: [],
  score: 0,
  lookupd: { indexedAt: "", lastSeenAt: "", verification: "unverified" },
  ...over,
});

test("find lists the skills the API returned beside the servers, under their own heading", () => {
  const out = formatResults({
    ranking: "provisional",
    results: [entry({})],
    skills: [
      entry({
        name: "io.github.acme.office/pdf-forms",
        kind: "skill",
        description: "Fill in PDF forms",
        transports: [],
        websiteUrl: "https://github.com/acme/office/tree/HEAD/skills/pdf-forms",
        install: [
          {
            runtime: "claude-code",
            kind: "command",
            label: "install the plugin carrying this skill",
            value: "claude plugin install office@claude-plugins-official",
          },
        ],
      }),
    ],
  });

  const lines = out.split("\n");
  const heading = lines.indexOf("Agent Skills for the same task (SKILL.md files, ranked apart):");
  expect(heading).toBeGreaterThan(lines.indexOf("1. io.github.acme/pdf-mcp  [unverified]"));
  expect(lines.slice(heading + 1)).toEqual([
    "",
    "1. io.github.acme.office/pdf-forms",
    "   Fill in PDF forms",
    "   source: https://github.com/acme/office/tree/HEAD/skills/pdf-forms",
    "   install (install the plugin carrying this skill):",
    "     claude plugin install office@claude-plugins-official",
    "",
  ]);
});

test("find prints no skills heading when the API returned none", () => {
  const none = formatResults({ ranking: "provisional", results: [entry({})], skills: [] });
  const absent = formatResults({ ranking: "provisional", results: [entry({})] });
  expect(none).toBe(absent);
  expect(none).not.toContain("Agent Skills");
});

test("find names a server's tools that match the task, and says nothing when there are none", () => {
  const out = formatResults({
    ranking: "provisional",
    results: [
      entry({
        matchedTools: [
          { name: "read_pdf", description: "Read a PDF" },
          { name: "extract_text", description: null },
        ],
      }),
      entry({ name: "io.github.acme/other", matchedTools: [] }),
    ],
  });

  expect(out).toContain("   tools for this: read_pdf, extract_text\n");
  expect(out.match(/tools for this/g)).toHaveLength(1);
});
