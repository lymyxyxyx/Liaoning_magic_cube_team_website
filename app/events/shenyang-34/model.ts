import { formatResult, parseResultInput } from "@/lib/weekly-result-utils";

export const groups = ["男子", "女子", "混合"];
export const events = ["枫叶", "金字塔", "二阶", "三阶", "镜面"];
export type Team = {
  id: string;
  name: string;
  group: string;
  slots: string[];
  assignments: string[];
  captain?: string;
  totalScore?: string;
};
export type Board = {
  teams: Team[];
  pools?: Record<string, Record<string, string[]>>;
  scores?: Record<string, Record<string, string>>;
  genders?: Record<string, string>;
  customRoster?: Record<string, string>;
  version: number;
};
export type View = Board & {
  user: string;
  roster: Record<string, string>;
  seedGenders: Record<string, string>;
};

export function standings(teams: Team[]) {
  const rows = teams.map((team) => {
    const raw = team.totalScore?.trim();
    let score = raw || "未录入";
    let time = Infinity;
    const test = team.slots.some((id) => id.startsWith("T"));
    if (raw) {
      try {
        const value = parseResultInput(raw);
        score = formatResult(value);
        if (typeof value === "number" && value > 0 && !test) time = value;
        if (value === 0) score = "待核对";
      } catch {
        score = "待核对";
      }
    }
    return { team, score, time, test };
  });
  rows.sort((a, b) => Number(a.test) - Number(b.test) || a.time - b.time);
  let rank = 0;
  return rows.map((row, index) => {
    if (row.time !== rows[index - 1]?.time) rank = index + 1;
    return { ...row, rank: Number.isFinite(row.time) ? rank : null };
  });
}
