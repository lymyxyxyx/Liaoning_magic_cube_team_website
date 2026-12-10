export const newsTags = ["公告", "赛事", "成绩", "活动", "其他"] as const;
export type NewsTag = (typeof newsTags)[number];

export type NewsItem = {
  id: string;
  slug: string;
  title: string;
  /** Publish date, YYYY-MM-DD. Used for sorting and display. */
  date: string;
  summary: string;
  /**
   * Article body. Markdown (marked) is the supported format; legacy plain
   * text keeps working because blank lines are paragraph breaks in both.
   */
  body: string;
  cover?: string;
  /** Primary category, kept for backward compatibility with older items. */
  tag?: string;
  /** Extra free-form tags shown as filter chips on /news. */
  tags?: string[];
  /** Author / byline shown on the detail page. */
  author?: string;
  /** Competition slug this item relates to; links the article to赛事详情. */
  relatedCompetition?: string;
  /** Optional external link; when set the card/detail can point off-site. */
  externalUrl?: string;
  /** 置顶：排在所有未置顶新闻之前（同组内仍按日期倒序），列表与详情显示置顶徽章。 */
  pinned?: boolean;
  published: boolean;
  createdAt: string;
};

/** Tag candidates for admin autocomplete: fixed categories + free-form tags in use. */
export function tagCandidates(items: NewsItem[]): string[] {
  const extra = new Set<string>();
  for (const item of items) {
    if (item.tag && !newsTags.includes(item.tag as NewsTag)) extra.add(item.tag);
    for (const tag of item.tags ?? []) if (tag) extra.add(tag);
  }
  return [...newsTags, ...extra];
}
