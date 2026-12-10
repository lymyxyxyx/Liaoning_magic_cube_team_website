"use client";

import { useState } from "react";
import results from "./results.json";
import styles from "./finals.module.css";

type Row = { rank: string | null; name: string; gender?: string; team?: string; members?: string; score?: string };
type Report = { id: string; kind: string; event: string; group: string; stage: string; rows: Row[] };
const reports: Report[] = results;
const individualReports = reports.filter((report) => report.kind !== "team");
type PlayerResult = { event: string; group: string; stage: string; rank: string | null; score?: string; substitute?: boolean; teamResult?: boolean };
type Player = { name: string; team: string; gender: string; results: PlayerResult[] };
const playerMap = new Map<string, Player>();
for (const report of individualReports) {
  for (const row of report.rows) {
    const key = JSON.stringify([row.name, row.team || ""]);
    if (!playerMap.has(key)) playerMap.set(key, { name: row.name, team: row.team || "未注明队伍", gender: row.gender || "", results: [] });
    playerMap.get(key)!.results.push({ event: report.event, group: report.group, stage: report.stage, rank: row.rank, score: row.score });
  }
}
// 团体成绩只能按成绩表注明的队伍和姓名匹配；替补单独标注。
for (const report of reports.filter((item) => item.kind === "team")) {
  for (const row of report.rows) {
    const [starters = "", substitutes = ""] = (row.members || "").split(/替补[：:]/);
    for (const [names, substitute] of [[starters, false], [substitutes, true]] as const) {
      for (const name of names.split(/[、，,。\s]+/).filter(Boolean)) {
        const key = JSON.stringify([name, row.name]);
        if (!playerMap.has(key)) playerMap.set(key, { name, team: row.name, gender: "", results: [] });
        playerMap.get(key)!.results.push({ event: report.event, group: report.group, stage: report.stage, rank: row.rank, score: row.score, substitute, teamResult: true });
      }
    }
  }
}
// 补充原始决赛对阵图中的辽宁队每轮用时；名次仍以成绩公告为准。
const relayRounds = [
  { group: "男子", seed: "1", rounds: [["A组", "0:34.284"], ["E组", "0:39.924"]] },
  { group: "男子", seed: "8", rounds: [["A组", "0:48.133"]] },
  { group: "混合", seed: "1", rounds: [["A组", "0:37.372"], ["E组", "0:37.785"], ["G组", "0:37.281"]] },
  { group: "混合", seed: "4", rounds: [["B组", "0:40.878"], ["E组", "0:41.640"]] },
  { group: "女子", seed: "1", rounds: [["E组", "0:37.267"], ["G组", "0:42.466"]] },
  { group: "女子", seed: "2", rounds: [["F组", "0:43.225"]] }
];
for (const team of relayRounds) {
  const prelim = reports.find((report) => report.kind === "team" && report.stage === "预赛" && report.group === team.group);
  const row = prelim?.rows.find((entry) => entry.name === "辽宁魔方代表队" && entry.rank === team.seed);
  const [starters = "", substitutes = ""] = (row?.members || "").split(/替补[：:]/);
  for (const [names, substitute] of [[starters, false], [substitutes, true]] as const) {
    for (const name of names.split(/[、，,。\s]+/).filter(Boolean)) {
      const player = playerMap.get(JSON.stringify([name, "辽宁魔方代表队"]));
      for (const [round, score] of team.rounds) player?.results.push({ event: `团体${team.group}`, group: team.group, stage: `决赛${round}`, rank: null, score, substitute, teamResult: true });
    }
  }
}
const players = Array.from(playerMap.values()).sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));

export function FinalsParticipants() {
  const [query, setQuery] = useState("");
  const [liaoningOnly, setLiaoningOnly] = useState(true);
  const [view, setView] = useState<"players" | "results">("players");
  const match = (text: string) => text.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
  const shownPlayers = players.filter((p) => (!liaoningOnly || p.team === "辽宁魔方代表队") && match(`${p.name} ${p.team} ${p.results.map((r) => `${r.event} ${r.group}`).join(" ")}`));
  return (
    <section className={`container section ${styles.participants}`} aria-labelledby="participants-heading">
      <div className={styles.participantHeading}><div><span className="eyebrow">2026 总决赛</span><h2 id="participants-heading">选手名单与参赛成绩</h2></div></div>
      <p className={styles.participantNote}>根据本站已录入的总决赛成绩整理，名单包含弃权选手和团体替补，不等同完整报名或实际到场名单；团体成绩按队伍和姓名匹配，替补不代表实际上场。</p>
      <div className={styles.participantControls}>
        <button type="button" className={styles.pill} aria-pressed={view === "players"} onClick={() => setView("players")}>{liaoningOnly ? "辽宁选手名单" : "选手名单"}</button>
        <button type="button" className={styles.pill} aria-pressed={view === "results"} onClick={() => setView("results")}>{liaoningOnly ? "辽宁选手成绩" : "选手成绩"}</button>
        <label className={styles.participantCheck}><input type="checkbox" checked={liaoningOnly} onChange={(event) => setLiaoningOnly(event.target.checked)} />只看辽宁代表队</label>
        <label className={styles.participantSearch}>搜索<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="姓名、队伍或项目" /></label>
      </div>
      {view === "players" ? <><p className={styles.participantCount}>共 {shownPlayers.length} 位选手；组别按已录入的个人成绩整理。</p><div className={styles.participantList}>{shownPlayers.map((p) => {
        const groups = Array.from(new Set(p.results.filter((r) => !r.teamResult && r.group && r.group !== "公开").map((r) => r.group)));
        return <div className={styles.participantRow} key={`${p.name}-${p.team}`}><strong>{p.name}</strong><span>{groups.length ? groups.map((group) => `${group}组`).join(" / ") : "组别见成绩"}</span><span>{p.team}</span></div>;
      })}</div>{shownPlayers.length === 0 && <p>没有找到符合条件的选手。</p>}</> : view === "results" ? <><p className={styles.participantCount}>共 {shownPlayers.length} 位选手，显示已录入的全部成绩（含第八名以后及弃权）；前三名及团体决赛成绩已标亮。</p><div className={styles.participantList}>{shownPlayers.map((p) => {
        const groups = Array.from(new Set(p.results.filter((r) => !r.teamResult && r.group && r.group !== "公开").map((r) => r.group)));
        return <article className={styles.playerDetails} key={`${p.name}-${p.team}`}><div className={styles.playerHeading}><strong>{p.name}</strong><span>{groups.length ? groups.map((group) => `${group}组`).join(" / ") : "组别见成绩"}</span><span>{p.team}</span></div><ul>{p.results.map((result, i) => {
          const teamFinal = result.teamResult && result.stage.startsWith("决赛");
          const topThree = !result.teamResult && result.rank && /^[1-3]$/.test(result.rank);
          return <li className={teamFinal || topThree ? styles.resultHighlight : undefined} key={`${result.event}-${result.group}-${result.stage}-${i}`}><strong>{result.event}{result.group ? ` · ${result.group}组` : ""} · {result.stage}</strong><span>{result.teamResult ? "团体成绩" : ""}{result.substitute ? "（替补）" : ""}{result.rank ? ` 第 ${result.rank} 名` : ""}{result.score ? ` · ${result.score}` : ""}{!result.rank && !result.score ? "成绩未注明" : ""}{teamFinal ? <em className={styles.resultBadge}>团体决赛</em> : topThree ? <em className={styles.resultBadge}>前三名</em> : null}</span></li>;
        })}</ul></article>;
      })}</div>{shownPlayers.length === 0 && <p>没有找到符合条件的选手。</p>}</> : null}
    </section>
  );
}
