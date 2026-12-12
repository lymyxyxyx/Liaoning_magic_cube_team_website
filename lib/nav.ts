/**
 * 全站导航唯一数据源。
 *
 * 桌面导航（SiteHeader）、移动导航、页脚（RootLayout）与 sitemap 均由此派生。
 * 新增/调整页面入口时只改这个文件，避免多处硬编码漂移。
 */

export type NavChild = { href: string; label: string };

export type NavItem = {
  /** 无 href 表示分组项（下拉菜单）。 */
  href?: string;
  label: string;
  children?: NavChild[];
};

export const mainNav: NavItem[] = [
  { href: "/", label: "首页" },
  { href: "/news", label: "新闻" },
  { href: "/weekly", label: "周赛" },
  { href: "/events", label: "赛事总览" },
  {
    label: "WCA",
    children: [
      { href: "/competitions?category=wca-official", label: "辽宁 WCA 赛事" },
      { href: "/liaoning-competitions", label: "辽宁选手参赛记录" },
      { href: "/liaoning-rankings", label: "辽宁 WCA 排名" },
      { href: "/liaoning-records", label: "辽宁 WCA 纪录" },
      { href: "/rankings", label: "WCA 排名" },
      { href: "/sum-of-ranks", label: "WCA 综合排名" }
    ]
  },
  {
    label: "国赛",
    children: [
      { href: "/national-events", label: "国赛专题" },
      { href: "/national-events/results", label: "分站赛成绩" },
      { href: "/national-events/finals", label: "总决赛成绩" },
      { href: "/national-events/qualifiers", label: "晋级名单" }
    ]
  },
  {
    label: "选手",
    children: [
      { href: "/person", label: "选手查询" },
      { href: "/judges", label: "裁判员" },
      { href: "/commercial-teams", label: "战队成员" }
    ]
  },
  {
    label: "其他赛事",
    children: [
      { href: "/weekly", label: "线上周赛" },
      { href: "/competitions?category=liaoning-province-open", label: "辽宁省赛" },
      { href: "/competitions?category=shenyang-city-open", label: "沈阳市赛" },
      { href: "/competitions", label: "全部赛事记录" }
    ]
  },
  {
    label: "专题",
    children: [
      { href: "/topics", label: "全部专题" },
      { href: "/provincial-competition", label: "辽宁省公开赛" }
    ]
  }
];

/** 页脚链接：精选导航项 + 站点信息页。 */
export const footerNav: NavChild[] = [
  { href: "/news", label: "新闻动态" },
  { href: "/weekly", label: "线上周赛" },
  { href: "/events", label: "赛事总览" },
  { href: "/national-events", label: "国赛专题" },
  { href: "/liaoning-rankings", label: "辽宁 WCA 排名" },
  { href: "/rankings", label: "WCA 排名" },
  { href: "/person", label: "辽宁选手" },
  { href: "/liaoning-competitions", label: "WCA 参赛记录" },
  { href: "/judges", label: "裁判员" },
  { href: "/commercial-teams", label: "战队成员" },
  { href: "/about", label: "关于本站" },
  { href: "/privacy", label: "隐私说明" }
];

/** 主导航所有叶子链接（含分组子项），顺序与导航一致。 */
export function mainNavLeafPaths(): string[] {
  return mainNav.flatMap((item) =>
    item.children ? item.children.map((child) => child.href.split("?")[0]) : [item.href ?? "/"]
  );
}
