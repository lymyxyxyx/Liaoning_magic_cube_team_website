import type { NewsItem } from "@/lib/news-types";

/** Validate a partial news payload. Returns an error message, or null when valid. */
export function validateNewsPayload(payload: Partial<NewsItem> | null | undefined): string | null {
  if (!payload || typeof payload !== "object") return "新闻数据不正确";
  if (payload.title !== undefined) {
    if (typeof payload.title !== "string" || !payload.title.trim()) return "标题不能为空";
    if (payload.title.length > 200) return "标题过长";
  }
  if (payload.body !== undefined && typeof payload.body !== "string") return "正文格式不正确";
  if (payload.body && payload.body.length > 100_000) return "正文过长";
  if (payload.summary !== undefined && typeof payload.summary !== "string") return "摘要格式不正确";
  if (payload.summary && payload.summary.length > 2000) return "摘要过长";
  if (payload.tags !== undefined) {
    if (!Array.isArray(payload.tags) || payload.tags.length > 10) return "标签不正确";
    if (!payload.tags.every((tag) => typeof tag === "string" && tag.length <= 20)) return "标签过长";
  }
  if (payload.date !== undefined && payload.date && !/^\d{4}-\d{2}-\d{2}$/.test(payload.date)) {
    return "日期格式应为 YYYY-MM-DD";
  }
  for (const key of ["cover", "author", "relatedCompetition", "externalUrl", "tag", "slug"] as const) {
    const value = payload[key];
    if (value !== undefined && value !== null && typeof value !== "string") return "字段格式不正确";
    if (typeof value === "string" && value.length > 2000) return "字段过长";
  }
  if (payload.externalUrl && !/^https?:\/\//i.test(payload.externalUrl)) {
    return "外链必须以 http(s):// 开头";
  }
  return null;
}
