import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { SumOfRanksClient } from "./sum-of-ranks-client";

export const metadata: Metadata = {
  title: "综合排名",
  description: "按 WCA 各项目排名汇总的辽宁选手综合排名，缺项自动计入。",
  alternates: { canonical: "/sum-of-ranks" },
  openGraph: { type: "website", url: "/sum-of-ranks", title: "综合排名" }
};

export default function SumOfRanksPage() {
  return (
    <>
      <PageHero className="ranking-page-hero" label="WCA 综合统计" title="综合排名">
        按各项目排名汇总，缺项自动计入。
      </PageHero>
      <SumOfRanksClient />
    </>
  );
}
