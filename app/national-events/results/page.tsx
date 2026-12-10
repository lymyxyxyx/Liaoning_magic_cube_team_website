import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Trophy } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { LazyNationalResultsTable, NationalResultsClient } from "./national-results-client";

export const metadata: Metadata = {
  title: "国赛比赛成绩",
  description: "2026 中国魔方运动巡回赛五组别项目成绩、全能成绩与接力成绩查询。",
  alternates: { canonical: "/national-events/results" },
  openGraph: { type: "website", url: "/national-events/results", title: "国赛比赛成绩" }
};
import {
  nationalAllAroundResults,
  nationalRelayResults,
  nationalResults,
  type NationalAllAroundRow,
  type NationalRelayRow,
  type NationalResultRow
} from "@/lib/national-results";

type ResultGroup = {
  key: string;
  id: string;
  station: string;
  event: string;
  group: string;
  rows: NationalResultRow[];
};

type AllAroundGroup = {
  key: string;
  id: string;
  station: string;
  event: string;
  group: string;
  rows: NationalAllAroundRow[];
};

type RelayGroup = {
  key: string;
  id: string;
  station: string;
  group: string;
  rows: NationalRelayRow[];
};

type EventIndexGroup<T extends { event: string }> = {
  event: string;
  groups: T[];
};

const resultIndexSections = [
  {
    title: "五组别项目",
    description: "三阶、二阶、枫叶",
    events: ["三阶", "二阶", "枫叶"]
  },
  {
    title: "三项年龄组项目",
    description: "金字塔、斜转、镜面",
    events: ["金字塔", "斜转", "镜面"]
  },
  {
    title: "二重奏",
    description: "U6组",
    events: ["二重奏"]
  },
  {
    title: "公开组项目",
    description: "redi、三盲、四阶、五阶、六阶、七阶",
    events: ["redi", "三盲", "四阶", "五阶", "六阶", "七阶"]
  }
];

const defaultStationName = "第一站 · 江苏盐城东台";
const stationParamMap = {
  first: defaultStationName,
  second: "第二站 · 湖南娄底"
} as const;

function getStation(row: { station?: string }) {
  return row.station || defaultStationName;
}

function makeId(prefix: string, key: string) {
  return `${prefix}-${key.replace(/[^\p{Script=Han}A-Za-z0-9]+/gu, "-").replace(/^-|-$/g, "")}`;
}

function groupResults(rows: NationalResultRow[]) {
  const groups = new Map<string, ResultGroup>();

  rows.forEach((row) => {
    const station = getStation(row);
    const key = `${station}-${row.event}-${row.group}`;
    const current = groups.get(key);
    if (current) {
      current.rows.push(row);
      return;
    }

    groups.set(key, {
      key,
      id: makeId("single", key),
      station,
      event: row.event,
      group: row.group,
      rows: [row]
    });
  });

  return Array.from(groups.values());
}

function groupAllAroundResults(rows: NationalAllAroundRow[]) {
  const groups = new Map<string, AllAroundGroup>();

  rows.forEach((row) => {
    const station = getStation(row);
    const key = `${station}-${row.event}-${row.group}`;
    const current = groups.get(key);
    if (current) {
      current.rows.push(row);
      return;
    }

    groups.set(key, {
      key,
      id: makeId("all-around", key),
      station,
      event: row.event,
      group: row.group,
      rows: [row]
    });
  });

  return Array.from(groups.values());
}

function groupRelayResults(rows: NationalRelayRow[]) {
  const groups = new Map<string, RelayGroup>();

  rows.forEach((row) => {
    const station = getStation(row);
    const key = `${station}-${row.group}`;
    const current = groups.get(key);
    if (current) {
      current.rows.push(row);
      return;
    }

    groups.set(key, {
      key,
      id: makeId("relay", key),
      station,
      group: row.group,
      rows: [row]
    });
  });

  return Array.from(groups.values());
}

function groupIndexByEvent<T extends { event: string }>(groups: T[]) {
  const eventGroups = new Map<string, EventIndexGroup<T>>();

  groups.forEach((group) => {
    const current = eventGroups.get(group.event);
    if (current) {
      current.groups.push(group);
      return;
    }

    eventGroups.set(group.event, {
      event: group.event,
      groups: [group]
    });
  });

  return Array.from(eventGroups.values());
}

function pickEventIndexGroups<T extends { event: string }>(groups: EventIndexGroup<T>[], events: string[]) {
  return events.map((event) => groups.find((group) => group.event === event)).filter(Boolean) as EventIndexGroup<T>[];
}

function formatIndexGroupLabel(group: { group: string; station?: string }) {
  return group.station && group.station !== defaultStationName
    ? `${group.station.replace(" · ", " ")} ${group.group}`
    : group.group;
}

function isShenyangTeam(team: string) {
  return team.includes("沈阳市魔方代表队");
}

function pickStation(value: string | string[] | undefined) {
  const key = Array.isArray(value) ? value[0] : value;
  if (!key) return null;
  return stationParamMap[key as keyof typeof stationParamMap] || null;
}

function filterRowsByStation<T extends { station?: string }>(rows: T[], station: string | null) {
  if (!station) return rows;
  return rows.filter((row) => getStation(row) === station);
}

function getStationParam(station: string) {
  return station === stationParamMap.second ? "second" : "first";
}

export default function NationalResultsPage({
  searchParams
}: {
  searchParams?: { station?: string | string[] };
}) {
  const selectedStation = pickStation(searchParams?.station);
  const shouldLazyLoadResultGroups = !selectedStation;
  const filteredResults = filterRowsByStation(nationalResults, selectedStation);
  const filteredAllAroundResults = filterRowsByStation(nationalAllAroundResults, selectedStation);
  const filteredRelayResults = filterRowsByStation(nationalRelayResults, selectedStation);
  const resultGroups = groupResults(filteredResults);
  const allAroundGroups = groupAllAroundResults(filteredAllAroundResults);
  const relayGroups = groupRelayResults(filteredRelayResults);
  const singleEventIndexGroups = groupIndexByEvent(resultGroups);
  const allAroundEventIndexGroups = groupIndexByEvent(allAroundGroups);
  const allRows = [...filteredResults, ...filteredAllAroundResults];
  const eventCount = new Set(allRows.map((row) => row.event)).size;
  const teamCount = new Set([
    ...allRows.map((row) => row.team).filter(Boolean),
    ...filteredRelayResults.map((row) => row.team)
  ]).size;
  const rowCount = filteredResults.length + filteredAllAroundResults.length + filteredRelayResults.length;

  return (
    <>
      <NationalResultsClient />
      <PageHero
        label={selectedStation || "国赛专题"}
        title={selectedStation ? "比赛成绩" : "巡回赛比赛成绩"}
        actions={
          <>
            <Link className="button" href="/national-events">
              <ArrowLeft size={16} />
              返回国赛专题
            </Link>
            <Link className="button primary" href="/national-events/qualifiers">
              <Trophy size={16} />
              晋级名单
            </Link>
          </>
        }
      >
        {selectedStation
          ? `整理 2026年中国魔方运动巡回赛${selectedStation}已录入的各组别成绩，包含三次还原、最终成绩和名次。`
          : "整理 2026年中国魔方运动巡回赛已录入的各站成绩，包含三次还原、最终成绩和名次；第二站先按现有截图录入，后续可继续补充。"}
      </PageHero>

      <section className="container section national-topic-section">
        <div className="national-qualifier-summary">
          <div className="stat">
            <strong>{eventCount}</strong>
            <span>已录入项目</span>
          </div>
          <div className="stat">
            <strong>{teamCount}</strong>
            <span>参赛队伍</span>
          </div>
          <div className="stat">
            <strong>{rowCount}</strong>
            <span>成绩记录</span>
          </div>
        </div>

        <section className="national-result-index" aria-label="成绩索引">
          <div>
            <span className="eyebrow">快速查询</span>
            <h2>按项目跳转</h2>
          </div>
          <div className="national-result-index-group">
            <strong>个人单项赛</strong>
            <div className="national-result-index-events">
              {resultIndexSections.map((section) => (
                <div className="national-result-index-section" key={section.title}>
                  <div>
                    <strong>{section.title}</strong>
                    <span>{section.description}</span>
                  </div>
                  {pickEventIndexGroups(singleEventIndexGroups, section.events).map((eventGroup) => (
                    <div className="national-result-index-event" key={eventGroup.event}>
                      <span>{eventGroup.event}</span>
                      <div>
                        {eventGroup.groups.map((group) => (
                          <a href={`#${group.id}`} key={group.key}>
                            {formatIndexGroupLabel(group)}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="national-result-index-group">
            <strong>个人全能与团体</strong>
            <div className="national-result-index-events compact">
              <div className="national-result-index-section">
                <div>
                  <strong>个人全能</strong>
                  <span>男子、女子</span>
                </div>
                {allAroundEventIndexGroups.map((eventGroup) => (
                  <div className="national-result-index-event" key={eventGroup.event}>
                    <span>{eventGroup.event.replace("个人全能", "")}</span>
                    <div>
                      {eventGroup.groups.map((group) => (
                        <a href={`#${group.id}`} key={group.key}>
                          {formatIndexGroupLabel(group)}
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="national-result-index-section">
                <div>
                  <strong>团体接力赛</strong>
                  <span>男子、女子、混合</span>
                </div>
                <div className="national-result-index-event">
                  <span>团体</span>
                  <div>
                    {relayGroups.map((group) => (
                      <a href={`#${group.id}`} key={group.key}>
                        {formatIndexGroupLabel(group)}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="national-qualifier-list">
          {resultGroups.map((group, groupIndex) => (
            <details
              className="national-qualifier-event"
              id={group.id}
              key={group.key}
              open={!shouldLazyLoadResultGroups || groupIndex === 0}
            >
              <summary>
                <strong>
                  {group.station} · {group.event} · {group.group}
                </strong>
                <span>{group.rows.length} 条成绩</span>
              </summary>
              {shouldLazyLoadResultGroups ? (
                <LazyNationalResultsTable
                  kind="single"
                  station={getStationParam(group.station)}
                  event={group.event}
                  group={group.group}
                  initialRows={groupIndex === 0 ? group.rows : undefined}
                />
              ) : (
                <div className="national-qualifier-table-wrap">
                  <table className="national-result-table">
                    <thead>
                      <tr>
                        <th>名次</th>
                        <th>姓名</th>
                        <th>性别</th>
                        <th>代表队</th>
                        <th>第一次</th>
                        <th>第二次</th>
                        <th>第三次</th>
                        <th>{group.event === "三盲" ? "最终成绩（三次最佳）" : "最终成绩（三次平均）"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.rows.map((row, rowIndex) => (
                        <tr
                          className={isShenyangTeam(row.team) ? "shenyang-team-row" : undefined}
                          key={`${group.key}-${row.rank || rowIndex}-${row.name}`}
                        >
                          <td data-label="名次">{row.rank || "-"}</td>
                          <td data-label="姓名">{row.name}</td>
                          <td data-label="性别">{row.gender}</td>
                          <td data-label="代表队">{row.team}</td>
                          <td data-label="第一次">{row.first || "-"}</td>
                          <td data-label="第二次">{row.second || "-"}</td>
                          <td data-label="第三次">{row.third || "-"}</td>
                          <td data-label={group.event === "三盲" ? "最终成绩（三次最佳）" : "最终成绩（三次平均）"}>{row.final || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </details>
          ))}

          {allAroundGroups.map((group) => (
            <details className="national-qualifier-event" id={group.id} key={group.key} open={!shouldLazyLoadResultGroups}>
              <summary>
                <strong>
                  {group.station} · {group.event} · {group.group}
                </strong>
                <span>{group.rows.length} 条成绩</span>
              </summary>
              {shouldLazyLoadResultGroups ? (
                <LazyNationalResultsTable
                  kind="all-around"
                  station={getStationParam(group.station)}
                  event={group.event}
                  group={group.group}
                />
              ) : (
                <div className="national-qualifier-table-wrap">
                  <table className="national-all-around-table">
                    <thead>
                      <tr>
                        <th>名次</th>
                        <th>姓名</th>
                        <th>性别</th>
                        <th>代表队</th>
                        <th>最终成绩</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.rows.map((row, rowIndex) => (
                        <tr
                          className={isShenyangTeam(row.team) ? "shenyang-team-row" : undefined}
                          key={`${group.key}-${row.rank || rowIndex}-${row.name}`}
                        >
                          <td data-label="名次">{row.rank || "-"}</td>
                          <td data-label="姓名">{row.name}</td>
                          <td data-label="性别">{row.gender}</td>
                          <td data-label="代表队">{row.team}</td>
                          <td data-label="最终成绩">{row.final}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </details>
          ))}

          {relayGroups.map((group) => (
            <details className="national-qualifier-event" id={group.id} key={group.key} open={!shouldLazyLoadResultGroups}>
              <summary>
                <strong>{group.station} · 团体接力赛 · {group.group}</strong>
                <span>{group.rows.length} 条成绩</span>
              </summary>
              {shouldLazyLoadResultGroups ? (
                <LazyNationalResultsTable kind="relay" station={getStationParam(group.station)} group={group.group} />
              ) : (
                <div className="national-qualifier-table-wrap">
                  <table className="national-relay-table">
                    <thead>
                      <tr>
                        <th>名次</th>
                        <th>代表队</th>
                        <th>组别</th>
                        <th>队长</th>
                        <th>队员</th>
                        <th>最终成绩</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.rows.map((row) => (
                        <tr
                          className={isShenyangTeam(row.team) ? "shenyang-team-row" : undefined}
                          key={`${group.key}-${row.rank}-${row.team}-${row.captain}`}
                        >
                          <td data-label="名次">{row.rank}</td>
                          <td data-label="代表队">{row.team}</td>
                          <td data-label="组别">{row.group}</td>
                          <td data-label="队长">{row.captain}</td>
                          <td data-label="队员">{row.members.join("、")}</td>
                          <td data-label="最终成绩">{row.final}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
