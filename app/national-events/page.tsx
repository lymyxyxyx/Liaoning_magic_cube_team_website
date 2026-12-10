import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "2026 国赛专题",
  description: "2026 年中国魔方运动巡回赛暨段级位积分赛专题：分站赛赛程、资格赛名单、总决赛晋级与辽宁选手成绩。",
  alternates: { canonical: "/national-events" },
  openGraph: { type: "website", url: "/national-events", title: "2026 国赛专题" }
};

const tourStops = [
  {
    name: "第一站",
    date: "4月18日-19日",
    city: "江苏东台",
    type: "分站赛",
    status: "已完成",
    qualifierHref: "/national-events/qualifiers",
    resultHref: "/national-events/results?station=first"
  },
  {
    name: "第二站",
    date: "5月3日-4日",
    city: "湖南娄底",
    type: "分站赛",
    status: "已完成",
    resultHref: "/national-events/results?station=second"
  },
  { name: "第三站", date: "6月13日-14日", city: "浙江遂昌", type: "分站赛" },
  { name: "第四站", date: "7月25日-26日", city: "陕西富平", type: "分站赛" },
  { name: "第五站", date: "10月31日-11月1日", city: "湖北随州", type: "分站赛" },
  { name: "总决赛", date: "12月5日-6日", city: "北京", type: "总决赛", status: "已完成", resultHref: "/national-events/finals" }
];

const individualGroups = [
  "二重奏魔方：U6组",
  "枫叶、二阶、三阶：U6、U9、U12、U18、成人组",
  "金字塔、斜转、镜面：U9、U12、U18、成人组",
  "三阶盲拧：U12、U18、成人组",
  "Redi、四阶、五阶、六阶、七阶：公开组"
];

const ageGroups = [
  "U6：2020年1月1日（含）以后出生",
  "U9：2017年1月1日-2019年12月31日出生",
  "U12：2014年1月1日-2016年12月31日出生",
  "U18：2008年1月1日-2013年12月31日出生",
  "成人组：2007年12月31日（含）以前出生",
  "公开组：不限年龄"
];

const registrationRules = [
  "通过地方体育行政部门、魔方协会、学校、培训主体等单位组织报名。",
  "每名选手分站赛限报1个组别个人全能赛、3项个人单项赛，可报2个组别团体接力赛。",
  "团体接力赛为5名队员+2名替补，混合组需至少含1名男性或1名女性选手。",
  "已取得总决赛名额的选手，不得在其他分站赛重复报名同一项目。"
];

const competitionRules = [
  "采用《中国魔方运动竞赛规则（试行）》。",
  "多人或多队同时参赛，赛前抽签确定分组和入场顺序。",
  "统一使用组委会提供赛具，三阶盲拧选手需自备眼罩。",
  "个人单项赛主项各项各组别冠军可获得总决赛资格。",
  "个人单项赛按3次平均评定，三阶盲拧按3次最快评定。",
  "个人全能和团体接力均按累计时间评定。"
];

export default function NationalEventsPage() {
  return (
    <div className="container national-compact">
      <header className="national-compact-header">
        <span className="eyebrow">棋牌国赛专题 · 2026</span>
        <h1>中国魔方运动巡回赛暨段级位积分赛</h1>
        <p>2026 赛季设 5 站分站赛和北京总决赛。这里汇集赛事日程、已整理的成绩及竞赛规程摘要。</p>
        <div className="national-compact-actions">
          <Link className="button primary" href="/national-events/finals">总决赛成绩与赛程</Link>
          <Link className="button" href="/national-events/results">分站赛成绩</Link>
          <a href="https://www.mindsports.org.cn" target="_blank" rel="noreferrer">中国智力运动网 ↗</a>
        </div>
      </header>

      <section className="national-compact-section" aria-labelledby="tour-heading">
        <div className="national-compact-heading"><div><span className="eyebrow">2026 赛季</span><h2 id="tour-heading">赛事日程与成绩</h2></div><span>5 站分站赛 · 1 场总决赛</span></div>
        <div className="national-compact-list">
          {tourStops.map((stop) => (
            <div className="national-compact-row" key={stop.name}>
              <strong>{stop.name}</strong><span>{stop.date}</span><span>{stop.city}</span>
              <div className="national-compact-links">
                {stop.qualifierHref ? <Link href={stop.qualifierHref}>晋级名单 →</Link> : null}
                {stop.resultHref ? <Link href={stop.resultHref}>{stop.type === "总决赛" ? "总决赛详情" : "比赛成绩"} →</Link> : null}
              </div>
            </div>
          ))}
        </div>
        <p className="national-compact-caption">赛程依据赛后报道整理；仅列出本站已整理的成绩入口。 <a href="https://www.sport.gov.cn/n20001280/n20067662/n20067613/c30219384/content.html" target="_blank" rel="noreferrer">查看国家体育总局报道 ↗</a></p>
      </section>

      <section className="national-compact-section" aria-labelledby="rules-heading">
        <div className="national-compact-heading"><div><span className="eyebrow">2026 竞赛总规程摘要</span><h2 id="rules-heading">项目与参赛规则</h2></div></div>
        <p className="national-compact-intro">主办单位：国家体育总局棋牌运动管理中心、中国魔方运动工作委员会。以下为 2026 年规程摘要，具体以官方通知为准。</p>
        <details className="national-compact-detail"><summary>竞赛项目与年龄组别</summary><div className="national-compact-detail-body">
          <h3>个人单项赛</h3><ul>{individualGroups.map((item) => <li key={item}>{item}</li>)}</ul>
          <h3>个人全能赛</h3><p>枫叶、金字塔、二阶、三阶、镜面魔方，设男子组和女子组，限时 300 秒。</p>
          <h3>团体接力赛</h3><p>枫叶、金字塔、二阶、三阶、镜面魔方依次接力，设男子组、女子组和混合组，限时 300 秒。</p>
          <h3>年龄组别</h3><ul>{ageGroups.map((item) => <li key={item}>{item}</li>)}</ul>
        </div></details>
        <details className="national-compact-detail"><summary>报名要求与竞赛办法</summary><div className="national-compact-detail-body">
          <h3>报名要求</h3><ul>{registrationRules.map((item) => <li key={item}>{item}</li>)}</ul>
          <h3>竞赛办法</h3><ul>{competitionRules.map((item) => <li key={item}>{item}</li>)}</ul>
          <p>除三阶盲拧、团体接力赛无观察时间外，其余项目观察时间上限 15 秒。</p>
          <h3>报名费用与材料</h3><p>基础费用 200 元/人；个人单项赛 20 元/项、个人全能赛 40 元/人、团体接力赛 50 元/队。报名材料包括身份证明、参赛承诺书和意外伤害险保单，具体要求以各站通知为准。</p>
        </div></details>
        <details className="national-compact-detail"><summary>录取名次与奖励</summary><div className="national-compact-detail-body"><ul>
          <li>分站赛各赛各组别录取前 6 名（队），颁发获奖证书和纪念魔方，并取得总决赛晋级资格。</li>
          <li>总决赛各赛各组别录取前 3 名，颁发奖牌、获奖证书和纪念魔方。</li>
          <li>个人全能赛第二阶段冠亚季军奖金分别为 3 万元、1 万元、0.5 万元，4–8 名颁发获奖证书。</li>
          <li>团体接力赛各组别冠军获得 1.5 万元奖金。</li>
          <li>总决赛打破 2025 年巡回赛总决赛全国纪录者可获得纪录证书和 5000 元奖金。</li>
        </ul></div></details>
      </section>
    </div>
  );
}
