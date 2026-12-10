import Link from "next/link";
import type { Metadata } from "next";
import { Award, CalendarDays, Newspaper, Trophy, UsersRound } from "lucide-react";
import { NewsCard } from "@/components/news-card";
import { ButtonLink, Card, CardHeading } from "@/components/ui";
import { achievements, competitions, getCompetitionDisplayName } from "@/lib/data";
import { getHomeStats } from "@/lib/home-stats";
import { getLiaoningRecords, type LocalRecordResult } from "@/lib/local-records";
import { getPublishedNews } from "@/lib/news-store";

export const revalidate = 120;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" }
};

const RECENT_COMPETITION_COUNT = 4;
/** 首页「最新纪录」条数：全部项目展平后按创造日期取最近几条。 */
const LATEST_RECORD_COUNT = 6;

type LatestRecordRow = LocalRecordResult & { eventNameZh: string };

/**
 * 解析赛事日期为「月 / 日」两段，用于首页日期块。
 * 支持 `2026-07-08` 与跨天范围 `2016-04-23~24`（取起始日）；无法解析返回 null。
 */
function parseDateParts(date: string): { month: string; day: string } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date.trim());
  if (!match) return null;
  return { month: match[2], day: match[3] };
}

/** 展平各项目的单次/平均纪录，按创造日期倒序取最近 N 条。 */
function pickLatestRecords(
  events: Awaited<ReturnType<typeof getLiaoningRecords>>,
  limit: number
): LatestRecordRow[] {
  return events
    .flatMap((event) =>
      [event.single, event.average]
        .filter((record): record is LocalRecordResult => Boolean(record))
        .map((record) => ({ ...record, eventNameZh: event.eventNameZh }))
    )
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, limit);
}

export default async function HomePage() {
  const [news, homeStats, recordEvents] = await Promise.all([
    getPublishedNews(9),
    getHomeStats(),
    // 内部已有 try/catch：DB 不可用或本地无选手库时返回 []，区块自动隐藏。
    getLiaoningRecords()
  ]);
  const latestRecords = pickLatestRecords(recordEvents, LATEST_RECORD_COUNT);

  const recentCompetitions = competitions
    .filter((competition) => competition.date)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, RECENT_COMPETITION_COUNT);

  const stats = [
    { icon: UsersRound, value: homeStats.playerCount, label: "收录 WCA 选手" },
    { icon: CalendarDays, value: competitions.length, label: "收录赛事" },
    { icon: Award, value: achievements.length, label: "荣誉档案" },
    { icon: Newspaper, value: news.length, label: "最新动态" }
  ];

  const [headline, ...restNews] = news;
  const sideNews = restNews.slice(0, 2);
  const listNews = restNews.slice(2, 7);

  const topAverageRows = [
    { gender: "男", top: homeStats.topMaleAverage },
    { gender: "女", top: homeStats.topFemaleAverage }
  ];
  const hasTopAverages = Boolean(homeStats.topMaleAverage || homeStats.topFemaleAverage);
  const topCities = homeStats.cities
    .filter((city) => city.playerCount > 0)
    .sort((a, b) => b.playerCount - a.playerCount)
    .slice(0, 4);

  return (
    <>
      {/* ── Hero：左文案 + 右头条新闻 ── */}
      <div className="hero-band">
        <section className="home-hero animate-in">
          <div className="home-hero-copy">
            <span className="eyebrow">辽宁魔方</span>
            <h1>辽宁魔方信息库</h1>
            <p>排名、纪录、赛事与选手档案，一站查询。</p>
            <div className="hero-actions home-hero-actions">
              <ButtonLink className="home-finals-button" href="/national-events/finals" variant="default">
                <Trophy size={17} aria-hidden="true" />
                国赛总决赛成绩与赛程
              </ButtonLink>
              <ButtonLink href="/liaoning-rankings" variant="primary">
                辽宁排名
              </ButtonLink>
              <ButtonLink className="home-record-button" href="/liaoning-records">
                辽宁纪录
              </ButtonLink>
              <ButtonLink className="home-person-button" href="/person">
                辽宁选手
              </ButtonLink>
              <ButtonLink className="home-competition-button" href="/competitions">
                辽宁选手参赛记录
              </ButtonLink>
            </div>
          </div>

          <div className="home-hero-news" aria-label="最新动态">
            {headline ? (
              <NewsCard item={headline} featured />
            ) : (
              <Card className="home-hero-news-empty">
                <span className="eyebrow">新闻动态</span>
                <strong>暂无新闻，敬请期待。</strong>
              </Card>
            )}
            {sideNews.map((item) => (
              <NewsCard item={item} row key={item.id} />
            ))}
          </div>
        </section>
      </div>

      {/* ── 数据总览 ── */}
      <section className="container section home-stats animate-in-delay" aria-label="数据总览">
        {stats.map(({ icon: Icon, value, label }) => (
          <Card className="home-stat" key={label}>
            <span className="home-stat-label">
              <Icon size={14} aria-hidden="true" />
              {label}
            </span>
            <strong className="home-stat-value">{value}</strong>
          </Card>
        ))}
      </section>

      {/* ── 排名 / 赛事 / 荣誉 三面板 ── */}
      <section className="container section home-panels animate-in-delay-2" aria-label="重点内容">
        <Card>
          <CardHeading
            label="辽宁三阶"
            title={hasTopAverages ? "平均成绩全省第一" : "选手城市分布"}
          />
          <div className="home-panel-list">
            {hasTopAverages
              ? topAverageRows.map(({ gender, top }) => (
                  <div className="home-panel-item" key={gender}>
                    <span>
                      <b>{top?.name || "暂无数据"}</b>
                      <small className="home-panel-sub">{gender}</small>
                    </span>
                    <span className="home-rank-result">{top?.result || "—"}</span>
                  </div>
                ))
              : topCities.map((city) => (
                  <div className="home-panel-item" key={city.city}>
                    <span>
                      <b>{city.city}</b>
                      <small className="home-panel-sub">选手</small>
                    </span>
                    <span className="home-rank-result">{city.playerCount} 人</span>
                  </div>
                ))}
          </div>
          <div className="home-panel-foot">
            <ButtonLink href="/liaoning-rankings" variant="ghost" size="sm">
              查看完整排名 →
            </ButtonLink>
          </div>
        </Card>

        <Card>
          <CardHeading label="赛事" title="最近赛事" />
          <div className="home-panel-list">
            {recentCompetitions.map((competition) => {
              const dateParts = parseDateParts(competition.date);
              return (
                <div className="home-panel-item home-panel-item--event" key={competition.id}>
                  {dateParts ? (
                    <span className="home-date-block" aria-hidden="true">
                      <b>{dateParts.month}月</b>
                      <i>{dateParts.day}</i>
                    </span>
                  ) : null}
                  <span className="home-event-main">
                    <Link href={`/competitions/${competition.slug}`} className="home-panel-link">
                      {getCompetitionDisplayName(competition)}
                    </Link>
                    <small className="home-panel-sub" title={competition.venue}>
                      {competition.city}
                      {competition.venue ? ` · ${competition.venue}` : ""}
                    </small>
                  </span>
                </div>
              );
            })}
          </div>
          <div className="home-panel-foot">
            <ButtonLink href="/competitions" variant="ghost" size="sm">
              全部赛事 →
            </ButtonLink>
          </div>
        </Card>

        <Card>
          <CardHeading label="荣誉" title="荣誉档案" />
          <div className="home-panel-list">
            {achievements.map((achievement) => (
              <div className="home-panel-item" key={achievement.id}>
                <span>
                  <Link href="/achievements" className="home-panel-link">
                    {achievement.title}
                  </Link>
                  <small className="home-panel-sub">{achievement.type}</small>
                </span>
                <span className="home-panel-meta">{achievement.year}</span>
              </div>
            ))}
          </div>
          <div className="home-panel-foot">
            <ButtonLink href="/achievements" variant="ghost" size="sm">
              全部荣誉 →
            </ButtonLink>
          </div>
        </Card>
      </section>

      {/* ── 最新纪录 ── */}
      {latestRecords.length > 0 ? (
        <section className="container section home-records animate-in-delay-2" aria-label="最新纪录">
          <div className="home-news-head">
            <span className="eyebrow">最新纪录</span>
            <div className="home-news-head-actions">
              <Link href="/liaoning-records" className="home-news-more">
                查看辽宁纪录 →
              </Link>
            </div>
          </div>
          <div className="home-record-list">
            {latestRecords.map((record) => (
              <Link
                className="home-record-item"
                href="/liaoning-records"
                key={`${record.eventNameZh}-${record.mode}-${record.wcaId}-${record.date}`}
              >
                <span className="home-record-main">
                  <b>{record.personName}</b>
                  <small>
                    {record.eventNameZh} · {record.mode === "single" ? "单次" : "平均"} · {record.city} ·{" "}
                    {record.date}
                  </small>
                </span>
                <span className="home-record-side">
                  <em className={`home-record-mode home-record-mode--${record.mode}`}>
                    {record.mode === "single" ? "单次" : "平均"}
                  </em>
                  <strong>{record.value}</strong>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* ── 新闻列表 ── */}
      {listNews.length > 0 ? (
        <section className="container section home-news animate-in-delay-2" aria-label="新闻动态">
          <div className="home-news-head">
            <span className="eyebrow">新闻动态</span>
            <div className="home-news-head-actions">
              <Link href="/topics" className="home-news-more">
                专题 →
              </Link>
              <Link href="/news" className="home-news-more">
                查看全部 →
              </Link>
            </div>
          </div>
          <div className="news-list">
            {listNews.map((item) => (
              <NewsCard key={item.id} item={item} row />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
