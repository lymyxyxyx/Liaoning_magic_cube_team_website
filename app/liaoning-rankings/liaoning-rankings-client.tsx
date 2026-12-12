"use client";

import Link from "next/link";
import "./liaoning-rankings.css";
import { CalendarClock, ChevronLeft, ChevronRight, ExternalLink, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PageHero } from "@/components/page-hero";
import { WcaFlag } from "@/components/wca-flag";
import { getCubingCompetitionNameZhByWcaId } from "@/lib/cubing-competition-name";
import { formatWcaExportDate, formatRankCell, formatWcaEventName, getWcaEventNameZh } from "@/lib/format";

type RankingMode = "single" | "average";
type Gender = "all" | "m" | "f";
type Scope = "province" | "city";

type MetadataOption = {
  id: string;
  name: string;
};

type LocalRankingRow = {
  rank: number;
  rankChange: number | null;
  officialRank: number;
  officialRankChange: number | null;
  worldRank: number;
  worldRankChange: number | null;
  genderLocalRank: number | null;
  genderOfficialRank: number | null;
  genderWorldRank: number | null;
  wcaId: string;
  name: string;
  country: string;
  countryName: string;
  countryIso2?: string | null;
  gender: string;
  result: string;
  resultDetails: string[];
  competitionId: string;
  competitionName: string;
  competitionNameZh?: string;
  date: string;
  province: string;
  city: string;
};

type LocalRankingsResponse = {
  rows: LocalRankingRow[];
  page: number;
  pageSize: number;
  totalCount?: number;
  hasNextPage: boolean;
  provinces: string[];
  cities: string[];
  profilesUpdatedAt?: string;
  competitionNamesUpdatedAt?: string;
};

type RankingPlayer = {
  wcaId: string;
  name: string;
  province: string;
  city: string;
};

const modeLabels: Record<RankingMode, string> = {
  single: "单次",
  average: "平均"
};

const genderLabels: Record<Gender, string> = {
  all: "不限",
  m: "男",
  f: "女"
};

const scopeLabels: Record<Scope, string> = {
  province: "省排名",
  city: "市排名"
};

const isDevelopmentPreview = process.env.NODE_ENV === "development";

const developmentEvents: MetadataOption[] = [{ id: "333", name: "3x3x3 Cube" }];

const mockLocalRankingRows: LocalRankingRow[] = [
  {
    rank: 1,
    rankChange: null,
    officialRank: 6,
    officialRankChange: null,
    worldRank: 6,
    worldRankChange: null,
    genderLocalRank: 1,
    genderOfficialRank: 6,
    genderWorldRank: 6,
    wcaId: "2024LIZH03",
    name: "Zhaokun Li（李昭昆）",
    country: "China",
    countryName: "China",
    countryIso2: "CN",
    gender: "m",
    result: "4.59",
    resultDetails: ["4.22", "4.57", "4.60", "4.61", "4.89"],
    competitionId: "LiaoningOpen2026",
    competitionName: "Liaoning Open 2026",
    date: "2026-01-05",
    province: "辽宁",
    city: "沈阳"
  },
  {
    rank: 2,
    rankChange: null,
    officialRank: 18,
    officialRankChange: null,
    worldRank: 34,
    worldRankChange: null,
    genderLocalRank: 2,
    genderOfficialRank: 16,
    genderWorldRank: 31,
    wcaId: "2023LIAO01",
    name: "Minghao Chen（陈明昊）",
    country: "China",
    countryName: "China",
    countryIso2: "CN",
    gender: "m",
    result: "5.18",
    resultDetails: ["4.93", "5.10", "5.20", "5.24", "5.41"],
    competitionId: "ShenyangCubingLeague2026",
    competitionName: "Shenyang Cubing League 2026",
    date: "2026-04-12",
    province: "辽宁",
    city: "沈阳"
  },
  {
    rank: 3,
    rankChange: null,
    officialRank: 29,
    officialRankChange: null,
    worldRank: 58,
    worldRankChange: null,
    genderLocalRank: 1,
    genderOfficialRank: 4,
    genderWorldRank: 11,
    wcaId: "2022DALI01",
    name: "Yue Zhao（赵悦）",
    country: "China",
    countryName: "China",
    countryIso2: "CN",
    gender: "f",
    result: "5.63",
    resultDetails: ["5.31", "5.55", "5.61", "5.73", "5.95"],
    competitionId: "DalianSummer2026",
    competitionName: "Dalian Summer 2026",
    date: "2026-03-23",
    province: "辽宁",
    city: "大连"
  },
  {
    rank: 4,
    rankChange: null,
    officialRank: 42,
    officialRankChange: null,
    worldRank: 89,
    worldRankChange: null,
    genderLocalRank: 3,
    genderOfficialRank: 37,
    genderWorldRank: 78,
    wcaId: "2021ANSH01",
    name: "Haoran Lin（林浩然）",
    country: "China",
    countryName: "China",
    countryIso2: "CN",
    gender: "m",
    result: "6.02",
    resultDetails: ["5.70", "5.96", "6.03", "6.08", "6.20"],
    competitionId: "AnshanOpen2026",
    competitionName: "Anshan Open 2026",
    date: "2026-02-11",
    province: "辽宁",
    city: "鞍山"
  },
  {
    rank: 5,
    rankChange: null,
    officialRank: 57,
    officialRankChange: null,
    worldRank: 122,
    worldRankChange: null,
    genderLocalRank: 4,
    genderOfficialRank: 51,
    genderWorldRank: 109,
    wcaId: "2025FUSH01",
    name: "Jinyi Sun（孙锦一）",
    country: "China",
    countryName: "China",
    countryIso2: "CN",
    gender: "m",
    result: "6.48",
    resultDetails: ["6.20", "6.39", "6.46", "6.58", "6.81"],
    competitionId: "FushunSpring2026",
    competitionName: "Fushun Spring 2026",
    date: "2026-02-02",
    province: "辽宁",
    city: "抚顺"
  }
];

export function LiaoningRankingsClient() {
  const [events, setEvents] = useState<MetadataOption[]>([]);
  const [lastExportDate, setLastExportDate] = useState("");
  const [event, setEvent] = useState("333");
  const [province, setProvince] = useState("辽宁");
  const [city, setCity] = useState("沈阳");
  const [scope, setScope] = useState<Scope>("province");
  const [mode, setMode] = useState<RankingMode>("average");
  const [gender, setGender] = useState<Gender>("all");
  const [page, setPage] = useState(1);
  const [rankings, setRankings] = useState<LocalRankingsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [playerQuery, setPlayerQuery] = useState("");
  const [playerSuggestions, setPlayerSuggestions] = useState<RankingPlayer[]>([]);
  const [playerSuggestionsHaveMore, setPlayerSuggestionsHaveMore] = useState(false);
  const [playerSearchStatus, setPlayerSearchStatus] = useState<"idle" | "loading" | "error">("idle");
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [selectedPlayer, setSelectedPlayer] = useState<RankingPlayer | null>(null);
  const [isPlayerSearchOpen, setIsPlayerSearchOpen] = useState(false);
  const playerSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/wca-metadata", { cache: "no-cache" })
      .then((response) => {
        if (!response.ok) throw new Error("metadata");
        return response.json();
      })
      .then((payload) => {
        if (cancelled) return;
        setEvents(payload.events || []);
        setLastExportDate(payload.lastExportDate || "");
      })
      .catch(() => {
        if (cancelled) return;
        if (isDevelopmentPreview) {
          setEvents(developmentEvents);
          setLastExportDate("2026-06-03");
          return;
        }
        setError("无法读取 WCA 项目列表。");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (selectedPlayer || !playerQuery.trim()) {
      setPlayerSuggestions([]);
      setPlayerSuggestionsHaveMore(false);
      setPlayerSearchStatus("idle");
      return;
    }

    const controller = new AbortController();
    setPlayerSearchStatus("loading");
    setActiveSuggestion(-1);
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ q: playerQuery, province, city, scope });
      fetch(`/api/local-rankings/players?${params}`, { signal: controller.signal })
        .then((response) => (response.ok ? response.json() : Promise.reject(new Error("players"))))
        .then((payload: { players?: RankingPlayer[]; hasMore?: boolean }) => {
          setPlayerSuggestions(payload.players || []);
          setPlayerSuggestionsHaveMore(Boolean(payload.hasMore));
          setPlayerSearchStatus("idle");
          setIsPlayerSearchOpen(true);
        })
        .catch((requestError) => {
          if (requestError.name !== "AbortError") {
            setPlayerSuggestions([]);
            setPlayerSuggestionsHaveMore(false);
            setPlayerSearchStatus("error");
          }
        });
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [playerQuery, selectedPlayer, province, city, scope]);

  useEffect(() => {
    function closePlayerSearch(event: MouseEvent) {
      if (!playerSearchRef.current?.contains(event.target as Node)) setIsPlayerSearchOpen(false);
    }
    document.addEventListener("mousedown", closePlayerSearch);
    return () => document.removeEventListener("mousedown", closePlayerSearch);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let didUseDevelopmentFallback = false;
    const params = new URLSearchParams({
      event,
      province,
      city,
      scope,
      mode,
      gender,
      page: String(page)
    });
    if (selectedPlayer) params.set("wcaId", selectedPlayer.wcaId);

    setIsLoading(true);
    setError("");
    const applyDevelopmentFallback = () => {
      if (!isDevelopmentPreview || didUseDevelopmentFallback) return;
      didUseDevelopmentFallback = true;
      setRankings({
        rows: [],
        page,
        pageSize: 100,
        hasNextPage: false,
        provinces: ["辽宁"],
        cities: ["沈阳", "大连", "鞍山", "抚顺"]
      });
      setError("");
      setIsLoading(false);
    };
    const developmentFallbackTimer = isDevelopmentPreview ? window.setTimeout(applyDevelopmentFallback, 1200) : undefined;

    fetch(`/api/local-rankings?${params}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("rankings");
        return response.json();
      })
      .then((payload: LocalRankingsResponse) => {
        if (developmentFallbackTimer) window.clearTimeout(developmentFallbackTimer);
        setRankings(payload);
      })
      .catch((requestError) => {
        if (developmentFallbackTimer) window.clearTimeout(developmentFallbackTimer);
        if (requestError.name !== "AbortError") {
          if (isDevelopmentPreview) {
            applyDevelopmentFallback();
            return;
          }
          setError("无法读取辽宁排名数据，请确认 WCA 数据库已同步。");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted && !didUseDevelopmentFallback) setIsLoading(false);
      });

    return () => {
      if (developmentFallbackTimer) window.clearTimeout(developmentFallbackTimer);
      controller.abort();
    };
  }, [event, province, city, scope, mode, gender, page, selectedPlayer]);

  const eventName = useMemo(() => {
    const found = events.find((item) => item.id === event);
    return found ? formatWcaEventName(found.id, found.name) : event;
  }, [events, event]);
  const isUsingMockRows = isDevelopmentPreview && !isLoading && (!rankings || rankings.rows.length === 0);
  const rows = isUsingMockRows
    ? mockLocalRankingRows
        .filter((row) => scope === "province" || row.city === city)
        .map((row, index) => ({ ...row, rank: index + 1, genderLocalRank: index + 1 }))
    : rankings?.rows || [];
  const visibleRows = selectedPlayer ? rows.filter((row) => row.wcaId === selectedPlayer.wcaId) : rows;
  const provinces = rankings?.provinces?.length ? rankings.provinces : ["辽宁"];
  const cities = rankings?.cities?.length ? rankings.cities : ["沈阳"];
  const areaLabel = scope === "province" ? `${province}省` : `${city}市`;
  const updateDateLabel = formatWcaExportDate(lastExportDate) || (isUsingMockRows ? "2026/06/03" : "");
  const showGenderRankColumns = gender !== "all";
  const showAverageDetailsColumn = mode === "average";
  const genderRankLabel = gender === "m" ? "男子" : "女子";
  const baseColumnCount = showGenderRankColumns ? 11 : 8;
  const totalColumnCount = baseColumnCount + (showAverageDetailsColumn ? 1 : 0);
  const visibleError = isUsingMockRows ? "" : error;
  const totalPages = rankings?.totalCount === undefined ? undefined : Math.ceil(rankings.totalCount / rankings.pageSize);

  function updateFilter(next: Partial<{ event: string; province: string; city: string; scope: Scope; mode: RankingMode; gender: Gender }>) {
    if (next.event) setEvent(next.event);
    if (next.province) setProvince(next.province);
    if (next.city) setCity(next.city);
    if (next.scope) setScope(next.scope);
    if (next.mode) setMode(next.mode);
    if (next.gender) setGender(next.gender);
    setPage(1);
  }

  function choosePlayer(player: RankingPlayer) {
    setSelectedPlayer(player);
    setPlayerQuery(`${player.name} · ${player.wcaId}`);
    setPlayerSuggestions([]);
    setIsPlayerSearchOpen(false);
    setPage(1);
  }

  function clearPlayer() {
    setSelectedPlayer(null);
    setPlayerQuery("");
    setPlayerSuggestions([]);
    setIsPlayerSearchOpen(false);
    setPage(1);
  }

  const pagination = !selectedPlayer ? (
    <nav className="wca-pagination local-ranking-pagination" aria-label="榜单分页">
      <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={isLoading || page === 1}>
        <ChevronLeft size={18} />上一页
      </button>
      <span>第 {page} 页{totalPages ? ` / 共 ${totalPages} 页` : ""}{rankings?.totalCount !== undefined ? ` · ${rankings.totalCount} 人` : ""}</span>
      <button type="button" onClick={() => setPage((value) => value + 1)} disabled={isLoading || !rankings?.hasNextPage}>
        下一页<ChevronRight size={18} />
      </button>
    </nav>
  ) : null;

  return (
    <>
      <PageHero className="ranking-page-hero local-ranking-page-hero" label="本地省市归属" title={`${areaLabel} ${eventName}排名`}>
        {scopeLabels[scope]} · {modeLabels[mode]} · {genderLabels[gender]}性别
      </PageHero>

      <section className="container section local-rankings-section rankings-workspace">
        <section className="weekly-event-section ranking-filter-section">
          <div className="ranking-player-search" ref={playerSearchRef}>
            <label htmlFor="liaoning-ranking-player-search">检索选手</label>
            <div className={`ranking-player-search-input ${isPlayerSearchOpen ? "is-open" : ""}`}>
              <Search size={18} aria-hidden="true" />
              <input
                id="liaoning-ranking-player-search"
                type="search"
                value={playerQuery}
                placeholder="输入姓名或 WCA ID"
                autoComplete="off"
                onChange={(changeEvent) => {
                  setPlayerQuery(changeEvent.target.value);
                  setSelectedPlayer(null);
                  setPlayerSuggestions([]);
                  setPlayerSuggestionsHaveMore(false);
                  setActiveSuggestion(-1);
                  setIsPlayerSearchOpen(true);
                }}
                onFocus={() => setIsPlayerSearchOpen(true)}
                onKeyDown={(keyboardEvent) => {
                  if (keyboardEvent.key === "ArrowDown" && playerSearchStatus === "idle" && playerSuggestions.length) {
                    keyboardEvent.preventDefault();
                    setActiveSuggestion((current) => Math.min(current + 1, playerSuggestions.length - 1));
                  }
                  if (keyboardEvent.key === "ArrowUp" && playerSearchStatus === "idle" && playerSuggestions.length) {
                    keyboardEvent.preventDefault();
                    setActiveSuggestion((current) => Math.max(current - 1, 0));
                  }
                  if (keyboardEvent.key === "Enter" && playerSearchStatus === "idle" && playerSuggestions.length) {
                    keyboardEvent.preventDefault();
                    choosePlayer(playerSuggestions[Math.max(activeSuggestion, 0)]);
                  }
                  if (keyboardEvent.key === "Escape") setIsPlayerSearchOpen(false);
                }}
                role="combobox"
                aria-autocomplete="list"
                aria-controls="liaoning-ranking-player-options"
                aria-expanded={isPlayerSearchOpen && Boolean(playerQuery.trim())}
                aria-activedescendant={activeSuggestion >= 0 ? `ranking-player-option-${activeSuggestion}` : undefined}
              />
              {playerQuery ? (
                <button type="button" onClick={clearPlayer} aria-label="清空选手检索">
                  <X size={17} />
                </button>
              ) : null}
            </div>
            {isPlayerSearchOpen && playerQuery.trim() && !selectedPlayer ? (
              <div className="ranking-player-suggestions" id="liaoning-ranking-player-options" role="listbox">
                {playerSearchStatus === "loading" ? (
                  <div className="ranking-player-search-empty" role="status">正在查找选手…</div>
                ) : playerSearchStatus === "error" ? (
                  <div className="ranking-player-search-empty" role="status">查询失败，请稍后重试。</div>
                ) : playerSuggestions.length ? (
                  playerSuggestions.map((player, index) => (
                    <button type="button" role="option" id={`ranking-player-option-${index}`} aria-selected={activeSuggestion === index} key={player.wcaId} onClick={() => choosePlayer(player)}>
                      <span>{player.name}</span>
                      <small>{player.wcaId} · {player.city || "城市待确认"}</small>
                    </button>
                  ))
                ) : (
                  <div className="ranking-player-search-empty">未找到匹配选手</div>
                )}
                {playerSearchStatus === "idle" && playerSuggestionsHaveMore ? <div className="ranking-player-search-empty">结果较多，请继续输入姓名或 WCA ID。</div> : null}
              </div>
            ) : null}
          </div>

          <div className="ranking-filter-card local-ranking-filter-card" aria-label="辽宁排名筛选">
            <div className="local-ranking-primary-filters">
              <label className="ranking-field">
                <span>项目</span>
                <select value={event} onChange={(changeEvent) => updateFilter({ event: changeEvent.target.value })}>
                  {events.map((item) => (
                    <option value={item.id} key={item.id}>
                      {getWcaEventNameZh(item.id, item.name)}
                    </option>
                  ))}
                </select>
              </label>

              <div className="ranking-field">
                <span>还原类型</span>
                <div className="ranking-toggle">
                  {(["single", "average"] as RankingMode[]).map((item) => (
                    <button
                      className={mode === item ? "active" : ""}
                      aria-pressed={mode === item}
                      type="button"
                      onClick={() => updateFilter({ mode: item })}
                      key={item}
                    >
                      {modeLabels[item]}
                    </button>
                  ))}
                </div>
              </div>

            </div>
            <details className="local-ranking-more-filters">
              <summary>
                <span>更多筛选</span>
                <small>{scopeLabels[scope]} · {scope === "city" ? `${province} ${city}` : province} · {genderLabels[gender]}性别</small>
              </summary>
              <div className="local-ranking-extra-filters">
                <div className="ranking-field">
                  <span>榜单类型</span>
                  <div className="ranking-toggle">
                    {(["province", "city"] as Scope[]).map((item) => (
                      <button
                        className={scope === item ? "active" : ""}
                        aria-pressed={scope === item}
                        type="button"
                        onClick={() => updateFilter({ scope: item })}
                        key={item}
                      >
                        {scopeLabels[item]}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="ranking-field">
                  <span>省份</span>
                  <select value={province} onChange={(changeEvent) => updateFilter({ province: changeEvent.target.value })}>
                    {provinces.map((item) => (
                      <option value={item} key={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                {scope === "city" ? (
                  <label className="ranking-field">
                    <span>城市</span>
                    <select value={city} onChange={(changeEvent) => updateFilter({ city: changeEvent.target.value })}>
                      {cities.map((item) => (
                        <option value={item} key={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}

                <div className="ranking-field">
                  <span>性别</span>
                  <div className="ranking-toggle">
                    {(["all", "m", "f"] as Gender[]).map((item) => (
                      <button
                        className={gender === item ? "active" : ""}
                        aria-pressed={gender === item}
                        type="button"
                        onClick={() => updateFilter({ gender: item })}
                        key={item}
                      >
                        {genderLabels[item]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </details>
          </div>
        </section>

        <section className="weekly-event-section ranking-results-section">
          <div className="section-header">
            <div>
              <h2>{eventName}{scopeLabels[scope]} <small>{selectedPlayer ? "已定位 1 人" : `本页 ${visibleRows.length} 人`}</small></h2>
            </div>
            <div className="ranking-source-line">
              {updateDateLabel ? (
                <>
                  <CalendarClock size={14} />
                  <span className="ranking-source-label">数据更新</span>
                  <span>{updateDateLabel}</span>
                </>
              ) : null}
            </div>
          </div>

          {visibleError ? <div className="wca-state">{visibleError}</div> : null}

          <details className="local-ranking-data-info">
            <summary>数据来源与更新时间</summary>
            <p>成绩与全国、世界排名来自 WCA{updateDateLabel ? `，数据日期 ${updateDateLabel}` : ""}。省市归属由本站选手库维护{rankings?.profilesUpdatedAt ? `，更新于 ${formatWcaExportDate(rankings.profilesUpdatedAt)}` : ""}。</p>
            <p>中文赛事名来自粗饼{rankings?.competitionNamesUpdatedAt ? `，同步于 ${formatWcaExportDate(rankings.competitionNamesUpdatedAt)}` : ""}；相同成绩并列，后续名次按人数顺延。</p>
          </details>
          {pagination}

          <div className="result-table-wrap local-ranking-desktop-table">
            <table className={`result-table ranking-table local-ranking-results-table ${showGenderRankColumns ? "has-gender-ranks" : ""}`}>
              <thead>
                <tr>
                  <th>{scopeLabels[scope]}</th>
                  <th>姓名</th>
                  <th>性别</th>
                  <th>成绩</th>
                  <th>省市</th>
                  <th>全国排名</th>
                  <th>世界排名</th>
                  {showGenderRankColumns ? (
                    <>
                      <th>{genderRankLabel}{scopeLabels[scope]}</th>
                      <th>{genderRankLabel}全国排名</th>
                      <th>{genderRankLabel}世界排名</th>
                    </>
                  ) : null}
                  <th>比赛</th>
                  {showAverageDetailsColumn ? <th>平均明细</th> : null}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={totalColumnCount}>加载中...</td>
                  </tr>
                ) : null}
                {!isLoading && visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={totalColumnCount}>{selectedPlayer ? "该选手在当前项目与筛选条件下暂无排名。" : "当前筛选没有辽宁本地排名数据。"}</td>
                  </tr>
                ) : null}
                {!isLoading
                  ? visibleRows.map((row) => (
                      <tr key={`${scope}-${mode}-${event}-${row.wcaId}`}>
                        <td data-label={scopeLabels[scope]}>{row.rank}</td>
                        <td data-label="姓名">
                          <Link
                            className="table-person-link"
                            href={`/person/${row.wcaId}`}
                          >
                            {row.name}
                          </Link>
                        </td>
                        <td data-label="性别">{row.gender === "m" ? "男" : row.gender === "f" ? "女" : "-"}</td>
                        <td data-label="成绩" className="score-strong">
                          {row.result}
                        </td>
                        <td data-label="省市">{row.province} · {row.city || "城市待确认"}</td>
                        <td data-label="全国排名">{row.officialRank}</td>
                        <td data-label="世界排名">{row.worldRank}</td>
                        {showGenderRankColumns ? (
                          <>
                            <td data-label={`${genderRankLabel}${scopeLabels[scope]}`}>{formatRankCell(row.genderLocalRank)}</td>
                            <td data-label={`${genderRankLabel}全国排名`}>{formatRankCell(row.genderOfficialRank)}</td>
                            <td data-label={`${genderRankLabel}世界排名`}>{formatRankCell(row.genderWorldRank)}</td>
                          </>
                        ) : null}
                        <td data-label="比赛">
                          {row.competitionId ? (
                            <Link
                              className="table-person-link ranking-competition-link"
                              href={`https://www.worldcubeassociation.org/competitions/${row.competitionId}`}
                            >
                              <WcaFlag country={row.country} iso2={row.countryIso2} />
                              <span>
                                {row.competitionNameZh || getCubingCompetitionNameZhByWcaId(row.competitionId, row.competitionName) ||
                                  row.competitionName}
                              </span>
                              <ExternalLink size={14} />
                            </Link>
                          ) : (
                            <span className="muted-cell">未匹配比赛</span>
                          )}
                        </td>
                        {showAverageDetailsColumn ? (
                          <td data-label="平均明细">
                            {row.resultDetails?.length ? (
                              <small className="ranking-result-details">{row.resultDetails.join(" / ")}</small>
                            ) : (
                              <span className="muted-cell">-</span>
                            )}
                          </td>
                        ) : null}
                      </tr>
                    ))
                  : null}
              </tbody>
            </table>
          </div>

          {pagination}
        </section>
      </section>
    </>
  );
}
