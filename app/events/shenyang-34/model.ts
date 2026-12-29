export const groups = ["男子", "女子", "混合"];
export const events = ["枫叶", "金字塔", "二阶", "三阶", "镜面"];
export type Team = {
  id: string;
  name: string;
  group: string;
  slots: string[];
  assignments: string[];
  captain?: string;
};
export type Board = {
  teams: Team[];
  pools?: Record<string, Record<string, string[]>>;
  scores?: Record<string, Record<string, string>>;
  genders?: Record<string, string>;
  version: number;
};
export type View = Board & {
  user: string;
  roster: Record<string, string>;
  seedGenders: Record<string, string>;
};
