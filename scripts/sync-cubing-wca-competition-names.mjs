import { mkdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const outputPath = process.argv[2] || path.join(process.env.WCA_DATA_ROOT || "/app/data", "cubing-wca-competition-names.json");

async function readPage(page) {
  const url = new URL("https://cubing.com/competition");
  url.searchParams.set("page", String(page));
  const response = await fetch(url, {
    headers: { "User-Agent": "lncubing-competition-sync/1.0" },
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error(`Cubing returned HTTP ${response.status} on page ${page}`);
  const html = await response.text();
  const match = html.match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) throw new Error(`Missing competition data on page ${page}`);
  const data = JSON.parse(match[1]);
  const root = data[1];
  const state = data[data[root.data][1]];
  const list = data[state["competition-list"]];
  const indexes = data[list.competitions];
  const total = data[list.total];
  if (!Array.isArray(indexes) || !Number.isInteger(total)) {
    throw new Error(`Invalid competition data on page ${page}`);
  }
  return {
    total,
    competitions: indexes.map((index) => {
      const entry = data[index];
      return { wcaId: data[entry.wcaCompetitionId], nameZh: data[entry.nameZh] };
    })
  };
}

const first = await readPage(1);
if (first.competitions.length === 0 || first.total < first.competitions.length) {
  throw new Error("Incomplete competition list");
}
const pages = Math.ceil(first.total / first.competitions.length);
const all = [...first.competitions];
for (let page = 2; page <= pages; page += 1) {
  const next = await readPage(page);
  if (next.total !== first.total || next.competitions.length === 0) {
    throw new Error(`Competition list changed or page ${page} was empty`);
  }
  all.push(...next.competitions);
}
if (all.length !== first.total) throw new Error("Competition list is incomplete");
const names = {};
for (const competition of all) {
  if (typeof competition.wcaId === "string" && /^[A-Za-z0-9]+$/.test(competition.wcaId) &&
      typeof competition.nameZh === "string" && /[\u3400-\u9fff]/.test(competition.nameZh)) {
    const previous = names[competition.wcaId];
    if (previous && previous !== competition.nameZh) throw new Error(`Conflicting name for ${competition.wcaId}`);
    names[competition.wcaId] = competition.nameZh.trim();
  }
}
if (Object.keys(names).length < 100) throw new Error("Too few WCA names found");
const sorted = Object.fromEntries(Object.entries(names).sort(([a], [b]) => a.localeCompare(b)));
await mkdir(path.dirname(outputPath), { recursive: true });
const temporaryPath = `${outputPath}.${process.pid}.tmp`;
await writeFile(temporaryPath, JSON.stringify(sorted, null, 2) + "\n", "utf8");
await rename(temporaryPath, outputPath);
console.log(`Updated ${Object.keys(sorted).length} WCA competition names from ${all.length} Cubing competitions.`);
