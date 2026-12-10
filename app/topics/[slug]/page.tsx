import Link from "next/link";
import { ArrowLeft, ExternalLink, Flag } from "lucide-react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTopicBySlug } from "@/lib/topic-store";
import { renderMarkdown } from "@/lib/markdown";
import { competitions, getCompetitionDisplayName } from "@/lib/data";
import { getPublishedNews } from "@/lib/news-store";
import { NewsCard } from "@/components/news-card";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const topic = await getTopicBySlug(slug);
  if (!topic || !topic.published) return { title: "未找到该专题" };

  const description = (topic.summary || topic.title).slice(0, 150);
  const canonical = `/topics/${topic.slug}`;
  return {
    title: topic.title,
    description,
    alternates: { canonical },
    openGraph: { type: "article", url: canonical, title: topic.title, description }
  };
}

export default async function TopicDetailPage({ params }: Params) {
  const { slug } = await params;
  const topic = await getTopicBySlug(slug);
  if (!topic || !topic.published) notFound();

  const relatedCompetitions = topic.relatedCompetitions
    .map((competitionSlug) => competitions.find((competition) => competition.slug === competitionSlug))
    .filter((competition): competition is NonNullable<typeof competition> => Boolean(competition));

  const allNews = await getPublishedNews();
  const relatedNews = topic.relatedNews
    .map((newsSlug) => allNews.find((item) => item.slug === newsSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <article className="container section news-article">
      <Link href="/topics" className="news-back">
        <ArrowLeft size={15} />
        返回专题
      </Link>
      <div className="news-article-meta">
        {topic.label ? <span className="news-tag">{topic.label}</span> : null}
        <span className="news-date">{relatedCompetitions.length} 场关联赛事</span>
      </div>
      <h1 className="news-article-title">{topic.title}</h1>
      {topic.summary ? <p className="news-article-summary">{topic.summary}</p> : null}
      {topic.cover ? (
        <div className="news-article-cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={topic.cover} alt="" />
        </div>
      ) : null}

      {topic.sections.length > 0 ? (
        <div className="topic-sections">
          {topic.sections.map((section, index) => (
            <section className="topic-section" key={`${section.heading}-${index}`}>
              {section.heading ? <h2>{section.heading}</h2> : null}
              <div
                className="news-article-body"
                // HTML comes from lib/markdown.ts (escapes raw HTML, blocks unsafe URLs).
                dangerouslySetInnerHTML={{ __html: renderMarkdown(section.body) }}
              />
            </section>
          ))}
        </div>
      ) : null}

      {relatedCompetitions.length > 0 ? (
        <section className="topic-block">
          <h2>
            <Flag size={16} aria-hidden="true" />
            关联赛事
          </h2>
          <div className="topic-competition-list">
            {relatedCompetitions.map((competition) => (
              <Link className="topic-competition-item" href={`/competitions/${competition.slug}`} key={competition.id}>
                <strong>{getCompetitionDisplayName(competition)}</strong>
                <span>
                  {competition.date} · {competition.city}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {topic.gallery.length > 0 ? (
        <section className="topic-block">
          <h2>图集</h2>
          <div className="topic-gallery">
            {topic.gallery.map((image, index) => (
              <figure key={`${image.url}-${index}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt={image.caption || `${topic.title} 图集 ${index + 1}`} loading="lazy" />
                {image.caption ? <figcaption>{image.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      {relatedNews.length > 0 ? (
        <section className="topic-block">
          <h2>相关新闻</h2>
          <div className="news-grid">
            {relatedNews.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ) : null}

      {topic.links.length > 0 ? (
        <div className="topic-links">
          {topic.links.map((link) => (
            <a
              className="button"
              href={link.href}
              key={`${link.href}-${link.label}`}
              {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              {link.href.startsWith("http") ? <ExternalLink size={15} aria-hidden="true" /> : null}
              {link.label}
            </a>
          ))}
        </div>
      ) : null}
    </article>
  );
}
