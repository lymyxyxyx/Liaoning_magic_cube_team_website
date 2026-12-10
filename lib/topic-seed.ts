import type { Topic } from "@/lib/topic-store";

/**
 * 种子专题：仅在存储层完全无数据时展示。把现有的「2026 国赛」「辽宁省公开赛」
 * 两个栏目迁入 topics 模型，通过 links 关联既有深度页面（成绩/名单/赛程），
 * 并预留关联赛事、相关新闻与图集位。管理员保存后即以实际数据为准。
 */
export const seedTopics: Topic[] = [
  {
    id: "topic-national-events-2026",
    slug: "national-events-2026",
    title: "2026 中国魔方运动巡回赛",
    label: "全国赛事",
    summary:
      "2026年中国魔方运动巡回赛暨段级位积分赛专题：五站分站赛赛程、资格赛名单、总决赛晋级与辽宁选手成绩。",
    relatedCompetitions: [],
    relatedNews: ["2026-national-tour-finals-beijing"],
    gallery: [],
    sections: [
      {
        heading: "赛事结构",
        body: [
          "全年设 **五站分站赛** 与 **一站总决赛**：",
          "",
          "| 站次 | 日期 | 城市 |",
          "| --- | --- | --- |",
          "| 第一站 | 4月18日-19日 | 江苏东台 |",
          "| 第二站 | 5月3日-4日 | 湖南娄底 |",
          "| 第三站 | 6月13日-14日 | 浙江遂昌 |",
          "| 第四站 | 7月25日-26日 | 陕西富平 |",
          "| 第五站 | 10月31日-11月1日 | 湖北随州 |",
          "| **总决赛** | **12月5日-6日** | **北京** |"
        ].join("\n")
      },
      {
        heading: "组别设置",
        body: [
          "比赛按年龄与项目分组，主要组别包括：",
          "",
          "- U6（2020年1月1日以后出生）",
          "- U9（2017-2019年出生）",
          "- U12（2014-2016年出生）",
          "- U18 与成人组",
          "",
          "项目覆盖二重奏、枫叶、二阶、三阶、金字塔、斜转、镜面、三盲及四阶至七阶公开组。"
        ].join("\n")
      }
    ],
    links: [
      { label: "国赛专题首页", href: "/national-events" },
      { label: "资格赛名单", href: "/national-events/qualifiers" },
      { label: "分站赛成绩", href: "/national-events/results" },
      { label: "总决赛成绩与赛程", href: "/national-events/finals" }
    ],
    published: true,
    order: 100,
    createdAt: "2026-12-10T02:00:00.000Z",
    updatedAt: "2026-12-10T02:00:00.000Z"
  },
  {
    id: "topic-provincial-open-2026",
    slug: "provincial-open-2026",
    title: "2026 辽宁省魔方运动公开赛",
    label: "省级赛事",
    summary: "2026年辽宁省魔方运动公开赛专题：分组赛程、全部成绩与辽宁选手表现汇总。",
    relatedCompetitions: [],
    relatedNews: ["2026-provincial-results-online"],
    gallery: [],
    sections: [
      {
        heading: "项目与组别",
        body: [
          "本届省赛设 **7 个项目**、**5 个组别**：",
          "",
          "- 项目：三阶、二阶、金字塔、枫叶、镜面、二盲、三盲",
          "- 组别：U6、U8、U10、U12、O12",
          "",
          "成绩按「项目 × 组别」二维组织，可在专题页直接检索。"
        ].join("\n")
      },
      {
        heading: "成绩规模",
        body: [
          "各项目成绩条目：",
          "",
          "| 项目 | 成绩条数 |",
          "| --- | --- |",
          "| 三阶 | 197 |",
          "| 二阶 | 150 |",
          "| 金字塔 | 112 |",
          "| 枫叶 | 109 |",
          "| 镜面 | 69 |",
          "| 二盲 | 76 |",
          "| 三盲 | 13 |"
        ].join("\n")
      }
    ],
    links: [
      { label: "省赛专题与成绩", href: "/provincial-competition" },
      { label: "辽宁排名", href: "/liaoning-rankings" }
    ],
    published: true,
    order: 90,
    createdAt: "2026-12-10T02:00:00.000Z",
    updatedAt: "2026-12-10T02:00:00.000Z"
  }
];
