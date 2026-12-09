"use client";

import Image from "next/image";
import { CalendarDays, ChevronRight, FileText, Search, Trophy } from "lucide-react";
import { useRef, useState } from "react";
import results from "./results.json";
import { schedule } from "./schedule";
import styles from "./finals.module.css";

type Kind = "single" | "all" | "team";
type Gender = "男" | "女";
type ResultRow = {
  rank: string | null;
  name: string;
  gender?: string;
  group?: string;
  team?: string;
  members?: string;
  score?: string;
  attempts?: string[];
};
type Report = {
  id: string;
  session: string;
  kind: string;
  event: string;
  group: string;
  stage: string;
  rule?: string;
  rows: ResultRow[];
};

const reports: Report[] = results;
const allAroundFinalId = "all-final";
const isAllAroundPrelim = (report: Report) => report.kind === "all" && report.stage === "第一阶段";
const playerKey = (row: ResultRow) => JSON.stringify([row.name, row.team]);
const singleEventColumns = [
  { session: "2x2", title: "二阶" },
  { session: "3x3", title: "三阶" },
  { session: "mirror", title: "镜面" },
  { session: "maple", title: "枫叶" },
  { session: "pyraminx", title: "金字塔" }
].map(column => ({
  ...column,
  scores: new Map(reports.filter(report => report.session === column.session).flatMap(report =>
    report.rows.map(row => [playerKey(row), row.score] as const)
  ))
}));
const allAroundQualifiers = new Set(reports.find(report => report.id === allAroundFinalId)?.rows.map(playerKey));
const allAroundRanking = reports.filter(isAllAroundPrelim).flatMap(report =>
  report.rows.flatMap(row => {
    const time = row.score?.match(/^(\d+):(\d+)\.(\d{3})$/);
    if (!time) return [];
    const milliseconds = (Number(time[1]) * 60 + Number(time[2])) * 1000 + Number(time[3]);
    return milliseconds <= 60_000 ? [{ row, group: report.group, milliseconds }] : [];
  })
).sort((a, b) => a.milliseconds - b.milliseconds);
const allAroundRankingRows: ResultRow[] = allAroundRanking.map(({ row, group, milliseconds }, index) => ({
  ...row,
  group,
  rank: String(index > 0 && allAroundRanking[index - 1].milliseconds === milliseconds
    ? allAroundRanking.findIndex(item => item.milliseconds === milliseconds) + 1 : index + 1)
}));
const liaoningTeam = "辽宁魔方代表队";
const liaoningRelayPhotos: {
  group: "男子" | "女子" | "混合";
  id: string;
  src: string;
  width: number;
  height: number;
  members: string;
  round: "预赛" | "决赛";
  match?: string;
  time: string;
  caption?: string;
  hideCaption?: boolean;
}[] = [
  {
    group: "男子",
    id: "liaoning-men-a-final-photo",
    src: "/national-finals/photos/liaoning-men-a-final.jpg",
    width: 4096,
    height: 3072,
    members: "李昭昆、郭铠希、蒋茗朗、刘彦博、李靖豪",
    round: "决赛",
    match: "A 组",
    time: "34.284",
    caption: "从左到右：蒋茗朗（镜面）、李昭昆（三阶）、刘彦博（二阶）、郭铠希（金字塔）、李靖豪（枫叶）"
  },
  {
    group: "男子",
    id: "liaoning-men-a-final-wang-team-photo",
    src: "/national-finals/photos/liaoning-men-a-final-wang-team.jpg",
    width: 6240,
    height: 4160,
    members: "王一鸣、董一泽、杜百宸、王皓泽、张梓瑞。替补：刘一鸣、郭铠希",
    round: "决赛",
    match: "A 组",
    time: "48.133",
    caption: "从左到右：王一鸣（镜面）、董一择（三阶）、王皓泽（二阶）、杜百宸（金字塔）、张梓瑞（枫叶）"
  },
  {
    group: "女子",
    id: "liaoning-women-g-final-photo",
    src: "/national-finals/photos/liaoning-women-g-final.jpg",
    width: 6240,
    height: 4160,
    members: "李子贞、夏紫晨、韩沐遥、郭家瑶、刘佳雯",
    round: "决赛",
    match: "G 组",
    time: "42.466",
    caption: "从左到右：夏紫晨（镜面）、韩沐遥（三阶）、郭家瑶（二阶）、李子贞（金字塔）、刘佳雯（枫叶）"
  },
  {
    group: "女子",
    id: "liaoning-women-gao-team-prelim-photo",
    src: "/national-finals/photos/liaoning-women-gao-team-prelim.jpg",
    width: 5384,
    height: 3589,
    members: "高云淼、孙琰茹、韩雨轩、华夏、付荷语。替补：夏紫晨、孙梦妍",
    round: "预赛",
    time: "41.995",
    caption: "从左到右：韩雨轩（镜面）、付荷语（三阶）、高云淼（二阶）、孙琰茹（金字塔）、华夏（枫叶）。"
  },
  {
    group: "混合",
    id: "liaoning-mixed-prelim-photo",
    src: "/national-finals/photos/liaoning-mixed-prelim.jpg",
    width: 5504,
    height: 3669,
    members: "高云淼、李昭昆、李子贞、夏紫晨、韩雨轩",
    round: "预赛",
    time: "36.497",
    caption: "从左到右：夏紫晨（镜面）、李昭昆（三阶）、高云淼（二阶）、李子贞（金字塔）、韩雨轩（枫叶）。"
  },
  {
    group: "混合",
    id: "liaoning-mixed-guo-team-prelim-photo",
    src: "/national-finals/photos/liaoning-mixed-guo-team-prelim.png",
    width: 1620,
    height: 1080,
    members: "郭铠希、董一泽、刘彦博、刘佳雯、蒋茗朗",
    round: "预赛",
    time: "43.371",
    caption: "从左到右：蒋茗朗（镜面）、董一泽（三阶）、刘彦博（二阶）、郭铠希（金字塔）、刘佳雯（枫叶）。"
  },
  {
    group: "混合",
    id: "liaoning-mixed-wang-team-prelim-photo",
    src: "/national-finals/photos/liaoning-mixed-wang-team-prelim.png",
    width: 1620,
    height: 1080,
    members: "王一鸣、孙琰茹、韩沐遥、华夏、李靖豪。替补：张梓瑞、韩雨轩",
    round: "预赛",
    time: "52.588",
    caption: "从左到右：王一鸣（镜面）、韩沐遥（三阶）、华夏（二阶）、孙琰茹（金字塔）、李靖豪（枫叶）。"
  },
  {
    group: "混合",
    id: "liaoning-mixed-guo-team-final-photo",
    src: "/national-finals/photos/liaoning-mixed-guo-team-final.jpg",
    width: 5320,
    height: 3547,
    members: "郭铠希、董一泽、刘彦博、刘佳雯、蒋茗朗",
    round: "决赛",
    match: "E 组",
    time: "41.640",
    hideCaption: true
  }
];
const categories: { id: Kind; title: string; defaultReport: string }[] = [
  { id: "single", title: "个人单项", defaultReport: "3x3-u6" },
  { id: "all", title: "个人全能", defaultReport: "all-women-u9" },
  { id: "team", title: "团体接力", defaultReport: "team-men-prelim" }
];
const groups = ["U6", "U9", "U12", "U18", "成人", "公开"];
const teamGroups = [
  { title: "男子", prelimId: "team-men-prelim" },
  { title: "女子", prelimId: "team-women-prelim" },
  { title: "混合", prelimId: "team-mixed-prelim" }
];
const brackets = new Set(["team-men-final", "team-mixed-final", "team-women-final", allAroundFinalId]);
const sessions = schedule.flatMap(({ day, sessions }) =>
  sessions.flatMap(slot => slot.event ? [{ ...slot, day, event: slot.event }] : [])
);

function reportsForSession(session: string) {
  return reports.filter(report => report.session === session)
    .sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group));
}

function groupTitle(report: Report) {
  return [report.event, report.kind !== "team" && report.group ? `${report.group}组` : "", report.stage]
    .filter(Boolean).join(" · ");
}

function formatScore(score?: string) {
  if (!score) return "—";
  const match = score.match(/^(\d+):(\d+\.\d+)$/);
  if (!match) return score;
  return match[1] === "0" ? match[2] : `${match[1]}:${match[2].padStart(6, "0")}`;
}

function isLiaoningResult(row: ResultRow) {
  return row.team?.trim() === liaoningTeam || row.name.trim() === liaoningTeam;
}

function ScoreCell({ score, qualified }: { score?: string; qualified?: boolean }) {
  return (
    <td className={`${styles.score} ${styles.number}`}>
      {formatScore(score)}
      {qualified && <span className={styles.qualified}>出线</span>}
    </td>
  );
}

function ResultTable({ report, gender }: { report: Report; gender: Gender | "" }) {
  const isFinal = report.id === allAroundFinalId;
  const isPrelim = isAllAroundPrelim(report);
  const relayPhotos = report.kind === "team" ? liaoningRelayPhotos.filter(photo => photo.group === report.group) : [];
  const sourceRows = isFinal ? allAroundRankingRows : report.rows;
  const hasTime = sourceRows.some(row => row.score);
  const hasTeam = report.kind !== "team" && sourceRows.some(row => row.team);
  const hasAttempts = report.kind === "single";
  const hasGender = report.kind !== "team";
  const rows = hasGender && gender ? sourceRows.filter(row => row.gender === gender) : sourceRows;

  if (!rows.length) return <p className={styles.empty} role="status">本榜单没有符合筛选条件的成绩。</p>;

  return (
    <div className={styles.tableWrap} tabIndex={isFinal ? 0 : undefined}
      role={isFinal ? "region" : undefined} aria-label={isFinal ? "个人全能总榜，可横向滚动" : undefined}>
      <table className={isFinal ? `${styles.table} ${styles.overallTable}` : styles.table} aria-label={groupTitle(report)}>
        <thead>
          <tr>
            <th scope="col">{isFinal ? "总排名" : "名次"}</th>
            <th scope="col">{report.kind === "team" ? "代表队与阵容" : "选手"}</th>
            {hasGender && <th className={styles.genderColumn} scope="col">性别</th>}
            {isFinal && <th scope="col">组别</th>}
            {hasTeam && <th className={styles.teamColumn} scope="col">代表队</th>}
            {hasAttempts && ["第一次", "第二次", "第三次"].map(label =>
              <th className={styles.attempt} key={label} scope="col">{label}</th>
            )}
            {isFinal && singleEventColumns.map(column => (
              <th className={styles.singleScore} scope="col" key={column.session}>{column.title}</th>
            ))}
            {hasTime && <th className={styles.score} scope="col">{isFinal ? "初赛成绩" : "最终成绩"}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr className={isLiaoningResult(row) ? styles.liaoningRow : undefined} key={index}>
              <td className={styles.number}>{row.rank || "—"}</td>
              <td>
                <strong>{row.name || "—"}</strong>
                {row.gender && <span className={`${styles.mobileOnly} ${styles.mobileGender}`}>{row.gender}</span>}
                {row.members && <small>{row.members}</small>}
                {row.name === liaoningTeam && relayPhotos.filter(photo => row.members === photo.members && photo.id !== "liaoning-mixed-guo-team-final-photo").map(photo => (
                  <a className={styles.photoJump} key={photo.id} href={`#${photo.id}`}>
                    团队照片
                  </a>
                ))}
                {row.team && <small className={styles.mobileOnly}>{row.team}</small>}
                {hasAttempts && (
                  <div className={`${styles.mobileOnly} ${styles.mobileAttempts}`} aria-label="三次还原成绩">
                    {[0, 1, 2].map(attempt => (
                      <span className={styles.number} key={attempt}>{formatScore(row.attempts?.[attempt])}</span>
                    ))}
                  </div>
                )}
              </td>
              {hasGender && <td className={styles.genderColumn}>{row.gender || "—"}</td>}
              {isFinal && <td className={styles.number}>{row.group ? `${row.group}组` : "—"}</td>}
              {hasTeam && <td className={styles.teamColumn}>{row.team || "—"}</td>}
              {hasAttempts && [0, 1, 2].map(attempt => (
                <td className={`${styles.attempt} ${styles.number}`} key={attempt}>
                  {formatScore(row.attempts?.[attempt])}
                </td>
              ))}
              {isFinal && singleEventColumns.map(column => {
                const score = column.scores.get(playerKey(row));
                return (
                  <td className={`${styles.singleScore} ${styles.number}`} key={column.session}>
                    {score ? formatScore(score) : "/"}
                  </td>
                );
              })}
              {hasTime && <ScoreCell score={row.score} qualified={(isFinal || isPrelim) && allAroundQualifiers.has(playerKey(row))} />}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function FinalsClient() {
  const [page, setPage] = useState<"results" | "schedule">("results");
  const [query, setQuery] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [reportId, setReportId] = useState(categories[0].defaultReport);
  const [day, setDay] = useState("05");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const report = reports.find(item => item.id === reportId) ?? reports[0];
  const isTeam = report.kind === "team";
  const eventOptions = isTeam ? [] : sessions.filter(item => reports.some(r => r.session === item.event && r.kind === report.kind));
  const eventReports = isTeam
    ? ["预赛", "决赛"].flatMap(stage => reports.filter(item => item.kind === "team" && item.group === report.group && item.stage === stage))
    : reportsForSession(report.session);
  const date = schedule.find(item => item.day === day) ?? schedule[1];
  const term = query.trim().toLowerCase();
  const hits = term ? reports.flatMap(item => (item.id === allAroundFinalId ? allAroundRankingRows : item.rows).flatMap((row, index) =>
    (!gender || row.gender === gender) &&
    [row.name, row.team, row.members].some(value => value?.toLowerCase().includes(term))
      ? [{ report: item, row, index }] : []
  )) : [];

  function selectReport(id: string, navigate = false) {
    setReportId(id);
    setPage("results");
    setQuery("");
    if (navigate) {
      requestAnimationFrame(() => headingRef.current?.focus());
    }
  }

  function selectEvent(event: string, navigate = false) {
    const [next] = reportsForSession(event);
    if (next) selectReport(next.id, navigate);
  }

  return (
    <section className={`container section ${styles.finals}`}>
      <nav className={styles.pageNav} aria-label="总决赛信息">
        <button className={styles.pill} aria-pressed={page === "results"} onClick={() => setPage("results")}>
          <Trophy size={17} aria-hidden />成绩
        </button>
        <button className={styles.pill} aria-pressed={page === "schedule"} onClick={() => setPage("schedule")}>
          <CalendarDays size={17} aria-hidden />赛程
        </button>
      </nav>

      {page === "schedule" ? (
        <>
          <div className={styles.controls} aria-label="赛程日期">
            {schedule.map(item => (
              <button className={styles.pill} key={item.day} aria-pressed={day === item.day} onClick={() => setDay(item.day)}>
                12 月 {Number(item.day)} 日
              </button>
            ))}
          </div>
          <section className={styles.surface}>
            <div className={styles.panelHeader}><h2>{date.label}</h2></div>
            <ol className={styles.agenda}>
              {date.sessions.map(({ time, title, rules, event, before }) => (
                <li key={time}>
                  <span className={styles.number}>
                    <time dateTime={`2026-12-${date.day}T${time}+08:00`}>{time}</time>{before && " 前"}
                  </span>
                  <span><strong>{title}</strong>{rules && <small>{rules}</small>}</span>
                  {event && (
                    <button className={styles.pill} aria-label={`查看${title}成绩`} onClick={() => selectEvent(event, true)}>
                      看成绩 <ChevronRight size={14} aria-hidden />
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </section>
        </>
      ) : (
        <>
          <div className={styles.toolbar}>
            <div className={styles.controls} aria-label="成绩类别">
              {categories.map(category => (
                <button className={styles.pill} key={category.id} aria-pressed={!term && report.kind === category.id}
                  onClick={() => selectReport(category.defaultReport)}>
                  {category.title}
                </button>
              ))}
            </div>
            <div className={styles.queryControls}>
              <label className={styles.search}>
                <Search size={17} aria-hidden />
                <input type="search" aria-label="按选手姓名或代表队查成绩" placeholder="按选手姓名或代表队查询"
                  value={query} onChange={event => setQuery(event.target.value)} />
              </label>
              {(report.kind !== "team" || term) && (
                <label className={styles.genderFilter}>
                  性别
                  <select value={gender} onChange={event => setGender(event.target.value as Gender | "")}>
                    <option value="">全部</option>
                    <option value="男">男</option>
                    <option value="女">女</option>
                  </select>
                </label>
              )}
            </div>
          </div>

          {term ? (
            <section className={styles.surface}>
              <div className={styles.panelHeader}><div><h2>跨项目成绩</h2><p role="status">{hits.length} 条匹配成绩</p></div></div>
              {hits.length ? (
                <ul className={styles.hits}>
                  {hits.map(({ report: item, row, index }) => (
                    <li key={`${item.id}-${index}`}>
                      <button className={isLiaoningResult(row) ? styles.liaoningHit : undefined}
                        onClick={() => selectReport(item.id, true)} aria-label={`查看${row.name}的${groupTitle(item)}榜单`}>
                        <span>
                          <strong>{row.name || row.members}</strong>
                          <small>{[groupTitle(item), row.gender, row.team].filter(Boolean).join(" · ")}</small>
                        </span>
                        <span className={styles.hitScore}>
                          {row.rank ? `${item.id === allAroundFinalId ? "总排名 " : ""}第 ${row.rank} 名` : "—"}
                          {row.score && <small>{formatScore(row.score)}</small>}
                        </span>
                        <ChevronRight size={16} aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <p className={styles.empty}>没有找到符合条件的成绩。</p>}
            </section>
          ) : (
            <div className={isTeam ? styles.reportStack : styles.layout}>
              {isTeam ? (
                <nav className={styles.controls} aria-label="团体接力组别">
                  {teamGroups.map(group => (
                    <button className={styles.pill} key={group.title} aria-pressed={report.group === group.title}
                      onClick={() => selectReport(group.prelimId)}>
                      {group.title}
                    </button>
                  ))}
                </nav>
              ) : (
                <div className={`${styles.surface} ${styles.filters}`}>
                  <label>项目 / 轮次
                    <select value={report.session} onChange={event => selectEvent(event.target.value)}>
                      {eventOptions.map(item => <option key={item.event} value={item.event}>{item.title}</option>)}
                    </select>
                  </label>
                </div>
              )}

              <div className={styles.reportStack}>
                {eventReports.map(item => {
                  const session = sessions.find(slot => slot.event === item.session);
                  const hasBracket = brackets.has(item.id);
                  const relayPhotos = item.kind === "team" && item.stage === "决赛"
                    ? liaoningRelayPhotos.filter(photo => photo.group === item.group)
                    : [];
                  const image = `/national-finals/brackets/${item.id}.png`;
                  const pdf = `/national-finals/announcements/${item.id}.pdf`;

                  return (
                    <section className={styles.surface} key={item.id}>
                      <div className={styles.panelHeader}>
                        <div>
                          <h2 ref={item.id === report.id ? headingRef : undefined} tabIndex={-1}>{groupTitle(item)}</h2>
                          {item.id === allAroundFinalId ? (
                            <>
                              <p>初赛合并排名 · 1 分钟以内 · 出线以第二阶段公告为准</p>
                              <p className={styles.scrollHint}>横向滑动查看单项成绩</p>
                            </>
                          ) : (
                            <p>
                              {session && `12 月 ${Number(session.day)} 日 ${session.time} · `}
                              {item.rule || session?.rules || "最终名次"}
                              {item.rows.some(row => row.score) && " · 时间以秒或分:秒显示"}
                            </p>
                          )}
                        </div>
                        <a className={styles.pill} href={pdf} target="_blank" rel="noreferrer">
                          <FileText size={15} aria-hidden />原始公告 PDF
                        </a>
                      </div>
                      <ResultTable report={item} gender={gender} />
                      {hasBracket && (
                        <section className={styles.bracket} aria-label="决赛对阵">
                          <h3>决赛</h3>
                          <iframe className={styles.bracketPdf}
                            src={`${pdf}#view=FitH&toolbar=0&navpanes=0`}
                            title={`${groupTitle(item)}原始对阵图 PDF`} loading="lazy" />
                          <a className={styles.bracketPreview} href={pdf} target="_blank" rel="noreferrer">
                            <Image src={image} width={3509} height={2481} unoptimized
                              alt={`${groupTitle(item)}原始对阵图，点按打开 PDF`} />
                          </a>
                        </section>
                      )}
                      {relayPhotos.map(relayPhoto => (
                        <figure className={styles.teamPhoto} id={relayPhoto.id} key={relayPhoto.id}>
                          <a href={relayPhoto.src} target="_blank" rel="noreferrer" aria-label={`打开${relayPhoto.round}现场照片原图`}>
                            <Image src={relayPhoto.src} width={relayPhoto.width} height={relayPhoto.height}
                              sizes="(max-width: 760px) 94vw, 760px"
                              alt={`辽宁魔方代表队${item.group}接力${relayPhoto.round}现场照片`} />
                          </a>
                          {!relayPhoto.hideCaption && <figcaption>
                            <strong>辽宁魔方代表队 · {item.group}接力{relayPhoto.round}{relayPhoto.match && ` ${relayPhoto.match}`} · {relayPhoto.time} 秒</strong>
                            <span>{relayPhoto.caption ?? `队员：${relayPhoto.members}`}</span>
                          </figcaption>}
                        </figure>
                      ))}
                    </section>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
