import { readAppDocument, writeAppDocument } from "@/lib/app-document-store";
import { seedNews } from "@/lib/news-seed";
import type { NewsItem } from "@/lib/news-types";

const dataPath = `${process.cwd()}/data/news.json`;
export type { NewsItem } from "@/lib/news-types";

type RawNews = Partial<NewsItem>;

export async function readNews(): Promise<NewsItem[]> {
  const raw = await readAppDocument<RawNews>("news", dataPath);
  // Storage has nothing yet (no DB row, no mirror file): show seed content so
  // the front page is not empty. Any admin save replaces it with real data.
  return normalizeNews(raw ?? seedNews);
}

export async function writeNews(items: RawNews[]) {
  const normalized = normalizeNews(items);
  await writeAppDocument("news", dataPath, normalized);
  return normalized;
}

/** 置顶优先，其次按日期倒序。置顶组内同样按日期倒序。 */
function byPinnedThenDate(a: NewsItem, b: NewsItem): number {
  const pinnedA = a.pinned ? 1 : 0;
  const pinnedB = b.pinned ? 1 : 0;
  if (pinnedA !== pinnedB) return pinnedB - pinnedA;
  if (a.date < b.date) return 1;
  if (a.date > b.date) return -1;
  return 0;
}

/** Published items, pinned first then newest first. */
export async function getPublishedNews(limit?: number): Promise<NewsItem[]> {
  const items = (await readNews())
    .filter((item) => item.published)
    .sort(byPinnedThenDate);
  return typeof limit === "number" ? items.slice(0, limit) : items;
}

export async function getNewsBySlug(slug: string): Promise<NewsItem | undefined> {
  return (await readNews()).find((item) => item.slug === slug);
}

function normalizeNews(items: RawNews[]): NewsItem[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      const id = String(item.id || "").trim() || createNewsId();
      const title = String(item.title || "").trim();
      if (!title) return null;
      const slug = (String(item.slug || "").trim() || id).replace(/\s+/g, "-");
      const cover = String(item.cover || "").trim();
      const tag = String(item.tag || "").trim();
      const externalUrl = String(item.externalUrl || "").trim();
      const author = String(item.author || "").trim();
      const relatedCompetition = String(item.relatedCompetition || "").trim();
      const tags = Array.isArray(item.tags)
        ? Array.from(new Set(item.tags.map((value) => String(value || "").trim()).filter(Boolean)))
        : [];
      return {
        id,
        slug,
        title,
        date: String(item.date || "").trim() || new Date().toISOString().slice(0, 10),
        summary: String(item.summary || "").trim(),
        body: String(item.body || ""),
        ...(cover ? { cover } : {}),
        ...(tag ? { tag } : {}),
        ...(tags.length > 0 ? { tags } : {}),
        ...(author ? { author } : {}),
        ...(relatedCompetition ? { relatedCompetition } : {}),
        ...(externalUrl ? { externalUrl } : {}),
        ...(item.pinned === true ? { pinned: true } : {}),
        published: item.published !== false,
        createdAt:
          typeof item.createdAt === "string" && item.createdAt ? item.createdAt : new Date().toISOString()
      } satisfies NewsItem;
    })
    .filter(Boolean) as NewsItem[];
}

/**
 * Single-item CRUD. Each call reads-modifies-writes the whole document set
 * (the storage layer persists a JSON array), so callers stay serialized by
 * the admin session and traffic volume.
 */

export async function createNewsItem(input: Partial<NewsItem>): Promise<NewsItem> {
  const items = await readNews();
  const wantsCustomSlug = Boolean(String(input.slug || "").trim());
  const draft: NewsItem = {
    id: `news-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    slug: "",
    title: "",
    date: new Date().toISOString().slice(0, 10),
    summary: "",
    body: "",
    published: true,
    createdAt: new Date().toISOString(),
    ...input
  };
  const [saved] = normalizeNews([draft]);
  if (!saved) throw new Error("新闻内容不正确");
  // Blank slug: derive a readable one; custom slug: reject duplicates.
  if (!wantsCustomSlug) saved.slug = deriveSlug(saved.id, items);
  else if (items.some((item) => item.slug === saved.slug)) {
    throw new Error("该 slug 已被其他新闻使用");
  }
  await writeNews([saved, ...items]);
  return saved;
}

export async function updateNewsItem(id: string, patch: Partial<NewsItem>): Promise<NewsItem | undefined> {
  const items = await readNews();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return undefined;
  const merged = normalizeNews([{ ...items[index], ...patch, id: items[index].id }])[0];
  if (!merged) return undefined;
  if (merged.slug && merged.slug !== items[index].slug && items.some((item, i) => i !== index && item.slug === merged.slug)) {
    throw new Error("该 slug 已被其他新闻使用");
  }
  items[index] = merged;
  await writeNews(items);
  return merged;
}

export async function deleteNewsItem(id: string): Promise<boolean> {
  const items = await readNews();
  const next = items.filter((item) => item.id !== id);
  if (next.length === items.length) return false;
  await writeNews(next);
  return true;
}

function deriveSlug(id: string, existing: NewsItem[]): string {
  const base = id.replace(/^news-/, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
  let slug = base;
  let suffix = 2;
  while (existing.some((item) => item.slug === slug)) slug = `${base}-${suffix++}`;
  return slug;
}

function createNewsId() {
  return `news-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
