import Link from "next/link";
import { ArrowLeft, ExternalLink, Flag, UserRound } from "lucide-react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getNewsBySlug } from "@/lib/news-store";
import { renderMarkdown } from "@/lib/markdown";
import { competitions, getCompetitionDisplayName } from "@/lib/data";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const item = await getNewsBySlug(slug);
  if (!item || !item.published) return { title: "未找到该新闻" };

  const description = (item.summary || item.title).slice(0, 150);
  const canonical = `/news/${item.slug}`;
  return {
    title: item.title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: item.title,
      description,
      ...(item.cover ? { images: [item.cover] } : {})
    }
  };
}

export default async function NewsDetailPage({ params }: Params) {
  const { slug } = await params;
  const item = await getNewsBySlug(slug);
  if (!item || !item.published) notFound();

  const html = renderMarkdown(item.body);
  const relatedCompetition = item.relatedCompetition
    ? competitions.find((competition) => competition.slug === item.relatedCompetition)
    : undefined;

  return (
    <article className="container section news-article">
      <Link href="/news" className="news-back">
        <ArrowLeft size={15} />
        返回新闻
      </Link>
      <div className="news-article-meta">
        {item.pinned ? <span className="news-pin">置顶</span> : null}
        {item.tag ? <span className="news-tag">{item.tag}</span> : null}
        {(item.tags ?? []).map((tag) => (
          <Link className="news-tag news-tag--chip" href={`/news?tag=${encodeURIComponent(tag)}`} key={tag}>
            {tag}
          </Link>
        ))}
        <span className="news-date">{item.date}</span>
        {item.author ? (
          <span className="news-article-author">
            <UserRound size={13} aria-hidden="true" />
            {item.author}
          </span>
        ) : null}
      </div>
      <h1 className="news-article-title">{item.title}</h1>
      {item.summary ? <p className="news-article-summary">{item.summary}</p> : null}
      {item.cover ? (
        <div className="news-article-cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.cover} alt="" />
        </div>
      ) : null}
      <div
        className="news-article-body"
        // HTML comes from lib/markdown.ts, which escapes raw HTML and blocks
        // unsafe link/image protocols before anything reaches this sink.
        dangerouslySetInnerHTML={{ __html: html || "<p>正文待补充。</p>" }}
      />
      {relatedCompetition ? (
        <Link className="news-related-competition" href={`/competitions/${relatedCompetition.slug}`}>
          <Flag size={15} aria-hidden="true" />
          相关赛事：{getCompetitionDisplayName(relatedCompetition)}（{relatedCompetition.date}）
        </Link>
      ) : null}
      {item.externalUrl ? (
        <a className="button" href={item.externalUrl} target="_blank" rel="noreferrer">
          <ExternalLink size={16} />
          查看原文
        </a>
      ) : null}
    </article>
  );
}
