import { readAppDocument, writeAppDocument } from "@/lib/app-document-store";
import { seedTopics } from "@/lib/topic-seed";

const dataPath = `${process.cwd()}/data/topics.json`;

/**
 * 专题（Topic）：把省赛 / 国赛这类长期栏目抽象成数据模型。
 * 存储走 app_documents（PG 为真源，data/topics.json 为镜像/本地回退），
 * 无需建表。一个专题可关联：赛事、相关新闻、图集、外部链接。
 */
export type TopicSection = {
  heading: string;
  /** Markdown body for the section. */
  body: string;
};

export type TopicGalleryImage = {
  url: string;
  caption?: string;
};

export type Topic = {
  id: string;
  slug: string;
  /** 导航与卡片上显示的名称，如「辽宁省魔方锦标赛」。 */
  title: string;
  /** 小号眉标，如「省级赛事」。 */
  label?: string;
  summary: string;
  cover?: string;
  /** 关联赛事 slug（competitions 数据源）。 */
  relatedCompetitions: string[];
  /** 关联新闻 slug（news 数据源）。 */
  relatedNews: string[];
  gallery: TopicGalleryImage[];
  sections: TopicSection[];
  /** 站内跳转链接：专题详情页之外的固定入口，如历年成绩页。 */
  links: { label: string; href: string }[];
  published: boolean;
  /** 排序权重，越大越靠前。 */
  order: number;
  createdAt: string;
  updatedAt: string;
};

function normalizeSection(section: Partial<TopicSection>): TopicSection | null {
  const heading = String(section.heading || "").trim();
  const body = String(section.body || "");
  if (!heading && !body) return null;
  return { heading, body };
}

function normalizeLink(link: Partial<Topic["links"][number]>): Topic["links"][number] | null {
  const label = String(link.label || "").trim();
  const href = String(link.href || "").trim();
  if (!label || !href) return null;
  if (!/^(https?:\/\/|\/)/.test(href)) return null;
  return { label, href };
}

function normalizeGallery(image: Partial<TopicGalleryImage>): TopicGalleryImage | null {
  const url = String(image.url || "").trim();
  if (!url) return null;
  const caption = String(image.caption || "").trim();
  return caption ? { url, caption } : { url };
}

function normalizeTopic(raw: Partial<Topic>): Topic | null {
  const id = String(raw.id || "").trim();
  const title = String(raw.title || "").trim();
  if (!id || !title) return null;
  const slug = String(raw.slug || "").trim() || id;
  const now = new Date().toISOString();
  return {
    id,
    slug,
    title,
    ...(raw.label ? { label: String(raw.label).trim() } : {}),
    summary: String(raw.summary || ""),
    ...(raw.cover ? { cover: String(raw.cover).trim() } : {}),
    relatedCompetitions: Array.isArray(raw.relatedCompetitions)
      ? Array.from(new Set(raw.relatedCompetitions.map((value) => String(value || "").trim()).filter(Boolean)))
      : [],
    relatedNews: Array.isArray(raw.relatedNews)
      ? Array.from(new Set(raw.relatedNews.map((value) => String(value || "").trim()).filter(Boolean)))
      : [],
    gallery: Array.isArray(raw.gallery)
      ? (raw.gallery.map(normalizeGallery).filter(Boolean) as TopicGalleryImage[]).slice(0, 60)
      : [],
    sections: Array.isArray(raw.sections)
      ? (raw.sections.map(normalizeSection).filter(Boolean) as TopicSection[]).slice(0, 40)
      : [],
    links: Array.isArray(raw.links)
      ? (raw.links.map(normalizeLink).filter(Boolean) as Topic["links"][number][]).slice(0, 20)
      : [],
    published: raw.published !== false,
    order: Number.isFinite(raw.order) ? Number(raw.order) : 0,
    createdAt: typeof raw.createdAt === "string" && raw.createdAt ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === "string" && raw.updatedAt ? raw.updatedAt : now
  };
}

function normalizeTopics(raw: unknown): Topic[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => normalizeTopic(item as Partial<Topic>)).filter(Boolean) as Topic[];
}

/** 全部专题（含未发布，后台用）。存储层无数据时回退到种子专题。 */
export async function readAllTopics(): Promise<Topic[]> {
  const stored = await readAppDocument<Partial<Topic>>("topics", dataPath);
  return normalizeTopics(stored ?? seedTopics);
}

/** 已发布专题，按 order 降序。 */
export async function getPublishedTopics(): Promise<Topic[]> {
  return (await readAllTopics())
    .filter((topic) => topic.published)
    .sort((a, b) => b.order - a.order || (a.slug < b.slug ? -1 : 1));
}

export async function getTopicBySlug(slug: string): Promise<Topic | undefined> {
  return (await readAllTopics()).find((topic) => topic.slug === slug);
}

async function writeTopics(topics: Topic[]): Promise<Topic[]> {
  await writeAppDocument("topics", dataPath, topics);
  return topics;
}

export async function saveTopic(input: Partial<Topic>): Promise<Topic> {
  const topics = await readAllTopics();
  const now = new Date().toISOString();
  const existingIndex = input.id ? topics.findIndex((topic) => topic.id === input.id) : -1;
  const base = existingIndex >= 0 ? topics[existingIndex] : null;
  const merged = normalizeTopic({
    ...base,
    ...input,
    id: base?.id || input.id || `topic-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: base?.createdAt || now,
    updatedAt: now
  });
  if (!merged) throw new Error("专题内容不正确");
  if (topics.some((topic, index) => index !== existingIndex && topic.slug === merged.slug)) {
    throw new Error("该 slug 已被其他专题使用");
  }
  if (existingIndex >= 0) topics[existingIndex] = merged;
  else topics.unshift(merged);
  await writeTopics(topics);
  return merged;
}

export async function deleteTopic(id: string): Promise<boolean> {
  const topics = await readAllTopics();
  const next = topics.filter((topic) => topic.id !== id);
  if (next.length === topics.length) return false;
  await writeTopics(next);
  return true;
}
