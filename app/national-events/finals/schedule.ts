type Session = {
  time: string;
  title: string;
  rules?: string;
  event?: string;
  before?: boolean;
};

export const schedule: { day: string; label: string; sessions: Session[] }[] = [
  {
    day: "04", label: "报到与领队教练会", sessions: [
      { time: "19:00", title: "报到", before: true },
      { time: "19:30", title: "领队教练会" }
    ]
  },
  {
    day: "05", label: "第一单元", sessions: [
      { time: "08:30", title: "开幕式" },
      { time: "09:00", title: "三阶魔方", rules: "限时 180 秒", event: "3x3" },
      { time: "09:40", title: "斜转魔方", rules: "限时 60 秒", event: "skewb" },
      { time: "10:05", title: "四阶魔方", rules: "限时 180 秒", event: "4x4" },
      { time: "10:20", title: "六阶魔方", rules: "限时 600 秒", event: "6x6" },
      { time: "10:45", title: "团体男子预赛", rules: "限时 300 秒", event: "team-men-prelim" },
      { time: "11:10", title: "团体女子预赛", rules: "限时 300 秒", event: "team-women-prelim" },
      { time: "11:20", title: "团体混合预赛", rules: "限时 300 秒", event: "team-mixed-prelim" },
      { time: "11:40", title: "七阶魔方", rules: "限时 600 秒", event: "7x7" },
      { time: "14:00", title: "金字塔魔方", rules: "限时 40 秒", event: "pyraminx" },
      { time: "14:30", title: "男子个人全能 · 第一阶段", rules: "限时 300 秒", event: "all-men" },
      { time: "15:00", title: "女子个人全能 · 第一阶段", rules: "限时 300 秒", event: "all-women" },
      { time: "15:20", title: "团体男子决赛", rules: "单败淘汰制", event: "team-men-final" },
      { time: "15:40", title: "团体女子决赛", rules: "单败淘汰制", event: "team-women-final" },
      { time: "16:00", title: "团体混合决赛", rules: "单败淘汰制", event: "team-mixed-final" },
      { time: "16:50", title: "颁奖仪式" }
    ]
  },
  {
    day: "06", label: "第二单元", sessions: [
      { time: "09:00", title: "二阶魔方", rules: "限时 90 秒", event: "2x2" },
      { time: "09:30", title: "镜面魔方", rules: "限时 300 秒", event: "mirror" },
      { time: "10:10", title: "二重奏魔方", rules: "限时 40 秒", event: "duo" },
      { time: "10:20", title: "REDI 魔方", rules: "限时 120 秒", event: "redi" },
      { time: "10:35", title: "枫叶魔方", rules: "限时 40 秒", event: "maple" },
      { time: "11:20", title: "五阶魔方", rules: "限时 300 秒", event: "5x5" },
      { time: "11:35", title: "三阶盲拧", rules: "限时 300 秒", event: "3bld" },
      { time: "14:00", title: "个人全能赛 · 第二阶段", rules: "双败淘汰制 · 一对一 5 局 3 胜", event: "all-final" },
      { time: "16:40", title: "颁奖仪式" }
    ]
  }
];
