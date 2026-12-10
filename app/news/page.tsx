import Link from "next/link";
import { Clock3, UserRound, Newspaper, Pin } from "lucide-react";
import { getPublishedNews } from "@/lib/news-store";
import { newsTags } from "@/lib/news-types";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

export const metadata: Metadata = {
  title: "新闻动态",
  description: "辽宁地区魔方赛事、成绩、公告与活动的最新动态。",
  alternates: { canonical: "/news" }
};

type Search = { tag?: string; page?: string; q?: string };

function buildHref(tag: string | null, page: number, query = "") {
  const params = new URLSearchParams();
  if (tag) params.set("tag", tag);
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/news?${search}` : "/news";
}

export default async function NewsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { tag, page, q } = await searchParams;
  const query = (q || "").trim().slice(0, 100);
  const all = await getPublishedNews();

  // Tag filter: fixed categories match either tag or tags[]; free-form tags
  // only need to appear in tags[].
  const activeTag =
    tag && [...newsTags, ...all.flatMap((item) => item.tags ?? [])].includes(tag) ? tag : undefined;
  const filtered = all.filter((item) => {
    const matchesTag = !activeTag || item.tag === activeTag || (item.tags ?? []).includes(activeTag);
    const matchesQuery = !query || [item.title, item.summary, item.author, item.tag, ...(item.tags ?? [])]
      .some((value) => value?.toLowerCase().includes(query.toLowerCase()));
    return matchesTag && matchesQuery;
  });

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, Number.parseInt(page || "1", 10) || 1), pageCount);
  const items = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Aggregated chips: fixed categories first (even when empty), then extra tags in use.
  const usedExtraTags = Array.from(
    new Set(all.flatMap((item) => item.tags ?? []).filter((value) => value && !newsTags.includes(value as never)))
  );
  const chips: Array<{ label: string; count: number }> = [
    ...newsTags.map((value) => ({ label: value, count: all.filter((item) => item.tag === value).length })),
    ...usedExtraTags.map((value) => ({
      label: value,
      count: all.filter((item) => item.tag === value || (item.tags ?? []).includes(value)).length
    }))
  ];

  return (
    <>
      <section className="container news-index-hero">
        <nav className="news-breadcrumb" aria-label="面包屑"><Link href="/">首页</Link><span aria-hidden="true">›</span><span>新闻动态</span></nav>
        <span className="news-index-label">新闻动态</span>
        <h1>查看辽宁魔方最新动态</h1>
        <div className="news-index-stats"><span>搜索结果 <strong>{filtered.length}</strong></span><span>当前页 <strong>{currentPage}</strong></span></div>
      </section>
      <section className="container section news-index">
        <form className="news-search" action="/news" role="search">
          {activeTag ? <input type="hidden" name="tag" value={activeTag} /> : null}
          <label className="news-search-label" htmlFor="news-query">搜索新闻</label>
          <input id="news-query" name="q" type="search" defaultValue={query} placeholder="搜索标题、摘要或标签" />
          <button className="button" type="submit">搜索</button>
        </form>
        {all.length === 0 ? (
          <div className="news-empty">暂无新闻，敬请期待。</div>
        ) : (
          <>
            <details className="news-filter-panel" open={activeTag ? true : undefined}>
              <summary>按标签筛选{activeTag ? `：${activeTag}` : ""}</summary>
            <div className="news-filter" role="navigation" aria-label="按标签筛选">
              <Link
                className={`news-filter-chip${activeTag ? "" : " news-filter-chip--active"}`}
                href={buildHref(null, 1, query)}
              >
                全部 <span>{all.length}</span>
              </Link>
              {chips.map((chip) => (
                <Link
                  className={`news-filter-chip${activeTag === chip.label ? " news-filter-chip--active" : ""}`}
                  href={buildHref(chip.label, 1, query)}
                  key={chip.label}
                >
                  {chip.label} <span>{chip.count}</span>
                </Link>
              ))}
            </div>
            </details>

            {items.length === 0 ? (
              <div className="news-empty">没有找到符合条件的新闻。</div>
            ) : (
              <div className="news-index-list">
                {items.map((item) => (
                  <article className="news-index-item" key={item.id}>
                    <div className="news-index-badges">
                      {item.tag ? <span className="news-tag"><Newspaper size={13} aria-hidden="true" />{item.tag}</span> : null}
                      {item.pinned ? <span className="news-pin"><Pin size={12} aria-hidden="true" />置顶</span> : null}
                    </div>
                    <h2><Link href={`/news/${item.slug}`}>{item.title}</Link></h2>
                    {item.summary ? <p>{item.summary}</p> : null}
                    <Link className="news-index-more" href={`/news/${item.slug}`}>阅读全文 <span aria-hidden="true">→</span></Link>
                    <div className="news-index-meta"><time dateTime={item.date}><Clock3 size={13} aria-hidden="true" />{item.date}</time>{item.author ? <span><UserRound size={13} aria-hidden="true" />{item.author}</span> : null}</div>
                  </article>
                ))}
              </div>
            )}

            {pageCount > 1 ? (
              <nav className="news-pagination" aria-label="分页">
                {currentPage > 1 ? (
                  <Link className="button button--ghost button--sm" href={buildHref(activeTag ?? null, currentPage - 1, query)}>
                    上一页
                  </Link>
                ) : (
                  <span className="button button--ghost button--sm is-disabled" aria-disabled="true">
                    上一页
                  </span>
                )}
                <span className="news-pagination-status">
                  第 {currentPage} / {pageCount} 页
                </span>
                {currentPage < pageCount ? (
                  <Link className="button button--ghost button--sm" href={buildHref(activeTag ?? null, currentPage + 1, query)}>
                    下一页
                  </Link>
                ) : (
                  <span className="button button--ghost button--sm is-disabled" aria-disabled="true">
                    下一页
                  </span>
                )}
              </nav>
            ) : null}
          </>
        )}
      </section>
    </>
  );
}
