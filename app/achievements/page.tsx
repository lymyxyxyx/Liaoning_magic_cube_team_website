import Link from "next/link";
import type { Metadata } from "next";
import { AchievementBadge } from "@/components/cards";
import { PageHero } from "@/components/page-hero";
import { achievements, getAchievementCompetition, getAchievementPerson, getCompetitionDisplayName } from "@/lib/data";

export const metadata: Metadata = {
  title: "荣誉档案",
  description: "辽宁魔方选手与团队的世界纪录、全国冠军、赛事冠军、优秀裁判员与重要贡献荣誉档案。",
  alternates: { canonical: "/achievements" },
  openGraph: { type: "website", url: "/achievements", title: "荣誉档案" }
};

export default function AchievementsPage() {
  return (
    <>
      <PageHero label="荣誉与勋章" title="荣誉档案">
        人工维护世界纪录、全国冠军、赛事冠军、优秀裁判员、优秀教练员和重要活动贡献等荣誉。
      </PageHero>
      <section className="container section">
        <div className="grid">
          {achievements.map((achievement) => {
            const person = getAchievementPerson(achievement);
            const competition = getAchievementCompetition(achievement);
            return (
              <Link href={person ? `/people/${person.slug}` : "/achievements"} key={achievement.id}>
                <AchievementBadge
                  description={`${achievement.year} · ${person?.name || "相关人员"}${competition ? ` · ${getCompetitionDisplayName(competition)}` : ""}。${achievement.description}`}
                  title={achievement.title}
                  type={achievement.type}
                />
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
