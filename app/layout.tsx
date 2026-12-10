import type { Metadata } from "next";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { SiteHeader } from "@/components/site-header";
import { footerNav } from "@/lib/nav";

// 样式按序导入，顺序即层叠顺序（拆分自原 globals.css，拼接等价）。
// 修改/新增样式时请放进对应领域文件，保持此顺序不变。
import "./styles/01-tokens-base.css";
import "./styles/02-search-news.css";
import "./styles/03-cards-admin.css";
import "./styles/04-weekly-competitions.css";
import "./styles/05-rankings-events.css";
import "./styles/06-commercial.css";
import "./styles/07-responsive-patches.css";
import "./styles/08-dark-mode.css";
import "./styles/09-person.css";
import "./styles/10-weekly-tail.css";
import "./styles/11-components.css";
import "./styles/12-home.css";
import "./styles/13-topics.css";

const siteName = "辽宁地区魔方信息查询网";
const siteDescription =
  "辽宁地区魔方信息查询网汇集辽宁地区魔方选手、排名、赛事活动与荣誉经历等资料，供选手、家长和魔方爱好者查询参考。";

// 注意：不要在这里设置 alternates.canonical —— 根布局的 canonical 会被
// 所有未自行覆盖的页面继承，导致全站页面都声明 canonical 为首页。
export const metadata: Metadata = {
  metadataBase: new URL("https://lncubing.com"),
  title: {
    default: siteName,
    template: `%s | ${siteName}`
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: ["辽宁魔方", "沈阳魔方", "魔方", "WCA", "辽宁排名", "辽宁纪录", "魔方比赛", "速拧"],
  openGraph: {
    type: "website",
    siteName,
    locale: "zh_CN",
    title: siteName,
    description: siteDescription
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: siteDescription
  }
};

export const viewport = {
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className={GeistSans.className}>
        <AnalyticsTracker />
        <SiteHeader />
        <main>{children}</main>
        <footer className="site-footer">
          <div className="footer-inner">
            <div className="footer-brand">
              <strong>辽宁地区魔方信息查询网</strong>
              <span>汇集辽宁地区魔方选手的排名、赛事与档案信息</span>
            </div>
            <nav className="footer-nav" aria-label="底部导航">
              {footerNav.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="footer-meta">
              <a href="https://beian.miit.gov.cn" target="_blank" rel="noopener noreferrer">
                辽ICP备2026010407号-1
              </a>
              <a href="https://lncubing.com/admin/login">站点管理</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
