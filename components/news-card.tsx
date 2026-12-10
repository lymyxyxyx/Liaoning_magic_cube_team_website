import Link from "next/link";
import { ArrowRight, UserRound } from "lucide-react";
import type { NewsItem } from "@/lib/news-types";

export function NewsCard({
  item,
  row = false,
  featured = false
}: {
  item: NewsItem;
  row?: boolean;
  featured?: boolean;
}) {
  const classes = [
    "news-card",
    row ? "news-card--row" : "",
    featured ? "news-card--featured" : ""
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Link href={`/news/${item.slug}`} className={classes}>
      {item.cover ? (
        <div className="news-card-cover">
          {/* External cover URLs: plain img avoids next/image domain config. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.cover} alt="" loading={featured ? "eager" : "lazy"} />
        </div>
      ) : null}
      <div className="news-card-body">
        <div className="news-card-meta">
          {item.pinned ? <span className="news-pin">置顶</span> : null}
          {item.tag ? <span className="news-tag">{item.tag}</span> : null}
          <span className="news-date">{item.date}</span>
          {item.author ? (
            <span className="news-card-author">
              <UserRound size={12} aria-hidden="true" />
              {item.author}
            </span>
          ) : null}
          <span className="news-card-more">
            阅读全文
            <ArrowRight size={13} aria-hidden="true" />
          </span>
        </div>
        <strong className="news-card-title">{item.title}</strong>
        {item.summary ? <p className="news-card-summary">{item.summary}</p> : null}
        {featured && item.tags && item.tags.length > 0 ? (
          <div className="news-card-tags">
            {item.tags.slice(0, 4).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        ) : null}
      </div>
    </Link>
  );
}
