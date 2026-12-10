import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { getPublishedTopics } from "@/lib/topic-store";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "专题",
  description: "辽宁魔方省赛、国赛等长期赛事专题，聚合赛程、成绩、图集与相关新闻。",
  alternates: { canonical: "/topics" }
};

export default async function TopicsPage() {
  const topics = await getPublishedTopics();

  return (
    <>
      <PageHero label="专题" title="赛事专题">
        省赛、国赛等长期栏目：赛程、成绩、图集与相关新闻聚合在一处。
      </PageHero>
      <section className="container section">
        {topics.length === 0 ? (
          <div className="news-empty">暂无专题，敬请期待。</div>
        ) : (
          <div className="news-grid">
            {topics.map((topic) => (
              <Link className="news-card" href={`/topics/${topic.slug}`} key={topic.id}>
                {topic.cover ? (
                  <div className="news-card-cover">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={topic.cover} alt="" loading="lazy" />
                  </div>
                ) : null}
                <div className="news-card-body">
                  <div className="news-card-meta">
                    {topic.label ? <span className="news-tag">{topic.label}</span> : null}
                    <span className="news-date">
                      {topic.relatedCompetitions.length > 0
                        ? `${topic.relatedCompetitions.length} 场赛事`
                        : "专题"}
                    </span>
                  </div>
                  <strong className="news-card-title">{topic.title}</strong>
                  {topic.summary ? <p className="news-card-summary">{topic.summary}</p> : null}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
