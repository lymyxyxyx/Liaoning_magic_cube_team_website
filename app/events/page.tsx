import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Card } from "@/components/ui";
import "./events.css";

export const metadata: Metadata = {
  title: "赛事总览",
  description: "查询辽宁地区 WCA 赛事与成绩、中国魔方运动巡回赛和其他赛事活动。",
  alternates: { canonical: "/events" }
};

const sections = [
  {
    title: "WCA 赛事",
    description: "查询 WCA 官方赛事、辽宁选手参赛记录与成绩排名。",
    links: [
      { href: "/competitions?category=wca-official", label: "辽宁 WCA 赛事" },
      { href: "/liaoning-competitions", label: "辽宁选手参赛记录" },
      { href: "/liaoning-rankings", label: "辽宁 WCA 排名" },
      { href: "/liaoning-records", label: "辽宁 WCA 纪录" },
      { href: "/rankings", label: "WCA 排名" },
      { href: "/sum-of-ranks", label: "WCA 综合排名" }
    ]
  },
  {
    title: "国赛",
    description: "查看中国魔方运动巡回赛的分站赛、总决赛与参赛成绩。",
    links: [
      { href: "/national-events", label: "国赛专题" },
      { href: "/national-events/results", label: "分站赛成绩" },
      { href: "/national-events/finals", label: "总决赛成绩" },
      { href: "/national-events/qualifiers", label: "晋级名单" }
    ]
  },
  {
    title: "其他赛事与活动",
    description: "查看辽宁线上周赛、辽宁省赛和沈阳市赛。",
    links: [
      { href: "/events/shenyang-34", label: "沈阳第34届公开赛 · 团体组队" },
      { href: "/weekly", label: "辽宁线上周赛" },
      { href: "/competitions?category=liaoning-province-open", label: "辽宁省赛" },
      { href: "/competitions?category=shenyang-city-open", label: "沈阳市赛" },
      { href: "/competitions", label: "全部赛事记录" },
      { href: "/topics", label: "赛事专题" }
    ]
  }
];

export default function EventsPage() {
  return (
    <>
      <PageHero label="赛事" title="赛事总览">
        按赛事体系查找比赛、成绩和排名。
      </PageHero>
      <section className="container section event-directory" aria-label="赛事分类">
        {sections.map((section) => (
          <Card className="event-directory-section" key={section.title}>
            <h2>{section.title}</h2>
            <p>{section.description}</p>
            <ul>
              {section.links.map((link) => (
                <li key={link.href}><Link href={link.href}>{link.label}<span aria-hidden="true">→</span></Link></li>
              ))}
            </ul>
          </Card>
        ))}
      </section>
    </>
  );
}
