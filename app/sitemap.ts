import type { MetadataRoute } from "next";
import { competitions, people } from "@/lib/data";
import { getPublishedNews } from "@/lib/news-store";
import { getPublishedTopics } from "@/lib/topic-store";
import { mainNavLeafPaths } from "@/lib/nav";

const base = "https://lncubing.com";

// 公开可索引的静态路由：由导航数据源派生（lib/nav.ts），
// 再补上仅出现在页脚的站点信息页。gated 页面（/coaches、/athletes）、
// admin 和 API 路由不进导航，因此也不会进 sitemap。
const staticPaths = [...new Set([...mainNavLeafPaths(), "/about", "/privacy"])];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries = staticPaths.map((path) => ({
    url: `${base}${path}`,
    lastModified: now
  }));

  const news = await getPublishedNews();
  const newsEntries = news.map((item) => ({
    url: `${base}/news/${item.slug}`,
    lastModified: item.date ? new Date(item.date) : now
  }));

  const topics = await getPublishedTopics();
  const topicEntries = topics.map((topic) => ({
    url: `${base}/topics/${topic.slug}`,
    lastModified: topic.updatedAt ? new Date(topic.updatedAt) : now
  }));

  const peopleEntries = people.map((person) => ({
    url: `${base}/people/${person.slug}`,
    lastModified: now
  }));

  const competitionEntries = competitions.map((competition) => ({
    url: `${base}/competitions/${competition.slug}`,
    lastModified: now
  }));

  return [...staticEntries, ...newsEntries, ...topicEntries, ...peopleEntries, ...competitionEntries];
}
