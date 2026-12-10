import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PageHero } from "@/components/page-hero";
import { CommercialTeamsClient } from "@/app/commercial-teams/commercial-teams-client";
import { readCommercialTeams } from "@/lib/commercial-team-store";
import { getPostgresPool } from "@/lib/postgres";
import { enrichMembers } from "@/lib/commercial-team-enrichment";
import { hasCommercialAdminCookie } from "@/lib/commercial-admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "战队成员",
  description: "GAN、魔域、魔方格等魔方战队的辽宁成员名录与所属战队信息。",
  alternates: { canonical: "/commercial-teams" },
  openGraph: {
    type: "website",
    url: "/commercial-teams",
    title: "战队成员",
    description: "魔方战队的辽宁成员名录。"
  }
};

async function getWcaNames(wcaIds: string[]): Promise<Map<string, string>> {
  if (wcaIds.length === 0) return new Map();
  try {
    const { rows } = await getPostgresPool().query<{ wca_id: string; name: string }>(
      "SELECT wca_id, name FROM wca_persons WHERE wca_id = ANY($1::text[]) AND sub_id = '1'",
      [wcaIds]
    );
    return new Map(rows.map((r) => [r.wca_id, r.name]));
  } catch {
    return new Map();
  }
}

export default async function CommercialTeamsPage() {
  const [teams, isAdmin] = await Promise.all([
    readCommercialTeams(),
    hasCommercialAdminCookie(await cookies())
  ]);
  const publicTeams = teams.map((team) => {
    const publicTeam = { ...team };
    delete publicTeam.brandUrl;
    return publicTeam;
  });
  const allWcaIds = teams
    .flatMap((t) => t.members)
    .map((m) => m.wcaId)
    .filter((id): id is string => Boolean(id));

  const wcaNames = await getWcaNames([...new Set(allWcaIds)]);

  const enrichmentItems = teams.flatMap((t) =>
    t.members.filter((m) => m.wcaId).map((m) => ({ wcaId: m.wcaId!, teamName: t.name, gender: m.gender }))
  );
  const enrichmentMap = await enrichMembers(enrichmentItems);

  for (const team of publicTeams) {
    for (const member of team.members) {
      if (member.wcaId && enrichmentMap.has(member.wcaId)) {
        const enriched = enrichmentMap.get(member.wcaId)!;
        member.specialties = enriched.specialties;
        member.bio = enriched.bio;
      }
      if (team.id === "gan-gurus") {
        member.bio = member.bio.replace(/GAN战队成员。?/g, "").trim();
      }
      if (member.wcaId === "2019HUAH03") {
        member.specialties = ["2023仁川世锦赛金字塔冠军", "前金字塔亚洲纪录"];
      }
      if (member.wcaId === "2017HANY01") {
        member.specialties = ["2023仁川世锦赛国家杯冠军队长", "前三阶亚洲纪录、中国纪录保持者"];
        member.bio = "三阶与二阶速拧选手。三阶个人最佳单次 4.61 秒、平均 5.57 秒，平均世界排名第 58、中国排名第 27；二阶个人最佳单次 1.15 秒、平均 1.61 秒。";
      }
      if (member.wcaId === "2023GUOK01") {
        member.specialties = ["现斜转亚洲、全国纪录保持者", "2024亚锦赛斜转季军"];
      }
      if (member.wcaId === "2023DONG20") {
        member.specialties = ["三阶速拧平均世界第三"];
      }
      if (member.wcaId === "2024LIZH03") {
        member.specialties = ["三阶速拧世界第七"];
      }
      if (member.wcaId === "2019FUHE01") {
        member.specialties = ["四阶速拧女子世界第一"];
      }
      if (member.wcaId === "2019GAOY03") {
        member.specialties = ["三阶平均女子世界排名第 31"];
        member.bio = "三阶个人最佳单次 5.61 秒、平均 6.96 秒，平均中国排名第 125；金字塔个人最佳单次 2.15 秒、平均 3.07 秒，平均中国排名第 141。";
      }
      if (member.wcaId === "2025GAOY04") {
        member.specialties = ["三阶平均世界第149", "三阶单手平均中国第32"];
        member.bio = "三阶个人最佳单次 4.87 秒、平均 6.09 秒，平均世界排名第 149、中国排名第 42；三阶单手个人最佳单次 9.11 秒、平均 10.94 秒，平均中国排名第 32。";
      }
      if (member.wcaId === "2024ZHEN13") {
        member.specialties = ["第五届全国智运会三阶 U12 亚军", "三阶平均女子中国并列第21", "三阶平均女子世界并列第29"];
        member.bio = "三阶个人最佳单次 5.72 秒、平均 6.90 秒，平均中国排名第 113；二阶个人最佳单次 2.59 秒、平均 4.42 秒。";
      }
      if (member.wcaId === "2023ZHAN76") {
        member.specialties = ["2023沈阳公开赛 U10 组冠军", "三阶平均女子中国并列第32", "三阶平均女子世界并列第56"];
        member.bio = "三阶个人最佳单次 6.06 秒、平均 7.36 秒，平均中国排名第 185；四阶个人最佳单次 33.12 秒、平均 41.13 秒。";
      }
      if (member.wcaId === "2023XIAZ01") {
        member.specialties = ["斜转单次女子世界并列第7"];
        member.bio = "斜转个人最佳单次 1.26 秒、平均 2.84 秒，单次中国排名第 9；金字塔个人最佳单次 1.48 秒、平均 2.18 秒，平均中国排名第 25；三阶个人最佳单次 6.01 秒、平均 6.89 秒。";
      }
      if (member.wcaId === "2025LIYO01") {
        member.specialties = ["三阶平均女子世界并列第42"];
        member.bio = "三阶个人最佳单次 6.51 秒、平均 7.17 秒，平均中国排名第 153。";
      }
      if (member.wcaId === "2025XUYA01") {
        member.specialties = ["三阶速拧女子世界第三"];
        member.bio = "三阶与二阶速拧选手。三阶个人最佳单次 4.01 秒、平均 5.04 秒，平均世界排名第 18、女子世界排名第 3；二阶个人最佳单次 1.06 秒、平均 2.14 秒，平均中国排名第 120、女子世界排名第 34。";
      }
    }
  }

  return (
    <>
      <PageHero className="commercial-page-hero" label="战队成员" title="辽宁魔方战队成员">
        辽宁选手战队与青少年梯队信息。
      </PageHero>

      <section className="container section">
        <CommercialTeamsClient
          initialTeams={publicTeams}
          teamOptions={publicTeams.map((team) => team.name)}
          wcaNameEntries={[...wcaNames.entries()]}
          isAdmin={isAdmin}
        />
      </section>
    </>
  );
}
