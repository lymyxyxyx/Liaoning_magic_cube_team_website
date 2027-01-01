import { NextRequest, NextResponse } from "next/server";
import { randomUUID, createHmac, timingSafeEqual } from "node:crypto";
import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { getPublicWriteRateLimit } from "@/lib/public-write-rate-limit";
import { formatResult, parseResultInput } from "@/lib/weekly-result-utils";
import { createWorkbook } from "@/lib/weekly-results-xlsx";
import { groups, events, standings, type Board } from "../model";

const cookieName = "sy34_editor";
const secret = process.env.SHENYANG34_SECRET || process.env.AUTH_SECRET;
const password = process.env.SHENYANG34_PASSWORD;
function sign(value: string) {
  return createHmac("sha256", secret!)
    .update(value + ":" + password)
    .digest("hex");
}
function editor(req: NextRequest) {
  if (!secret || !password) return false;
  const [expires, signature] = (req.cookies.get(cookieName)?.value || "").split(
    ".",
  );
  if (
    !/^\d+$/.test(expires || "") ||
    Number(expires) <= Date.now() ||
    !/^[a-f0-9]{64}$/.test(signature || "")
  )
    return false;
  return timingSafeEqual(
    Buffer.from(signature, "hex"),
    Buffer.from(sign(expires), "hex"),
  );
}
const file = "data/shenyang34-board.json";
function reply(data: object, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
function error(message: string, status = 400) {
  return reply({ message }, status);
}
function read(): Board {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return { version: 0, pools: {}, teams: [] };
  }
}
export async function POST(req: NextRequest) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return error("请求来源无效", 403);
  const b = await req.json().catch(() => null);
  if (!b || typeof b.action !== "string") return error("请求格式错误");
  if (b.action === "login") {
    if (!getPublicWriteRateLimit(req, "sy34-login", 20, 60000).allowed)
      return error("尝试次数过多，请稍后再试", 429);
    if (!secret || !password) return error("服务端尚未配置编辑密钥", 503);
    if (typeof b.password !== "string" || b.password !== password)
      return error("密码错误", 401);
    const expires = String(Date.now() + 8 * 3600_000);
    const res = reply({ ok: true });
    res.cookies.set(cookieName, expires + "." + sign(expires), {
      httpOnly: true,
      sameSite: "strict",
      secure:
        req.nextUrl.protocol === "https:" ||
        req.headers.get("x-forwarded-proto") === "https",
      path: "/events/shenyang-34",
      maxAge: 8 * 3600,
    });
    return res;
  }
  if (b.action === "logout") {
    const res = reply({ ok: true });
    res.cookies.set(cookieName, "", { path: "/events/shenyang-34", maxAge: 0 });
    return res;
  }
  const roster: Record<string, string> = JSON.parse(
    readFileSync("data/shenyang34-roster.json", "utf8"),
  );
  const valid = (id: unknown): id is string =>
    typeof id === "string" && Object.hasOwn(roster, id);
  let seedGenders: Record<string, string> = {};
  try {
    seedGenders = JSON.parse(
      readFileSync("data/shenyang34-genders.json", "utf8"),
    );
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
  }
  // Keep test IDs separate from the numeric bibs in the sign-in sheet.
  for (let i = 1; i <= 10; i++) {
    const id = "T" + String(i).padStart(2, "0");
    const gender = i <= 5 ? "男" : "女";
    roster[id] = `测试${gender}${((i - 1) % 5) + 1}号`;
    seedGenders[id] = gender;
  }
  const user = editor(req) ? "editor" : "public";
  // One local Next process. Keep the read/check/rename synchronous to serialize edits.
  const board = read();
  Object.assign(roster, board.customRoster ?? {});
  // Older teams used the slot index as the event.
  for (const t of board.teams)
    t.assignments ??= t.slots.map((id, index) => (id ? events[index] : ""));
  const view = () => reply({ ...board, roster, seedGenders, user });
  if (b.action === "read") return view();
  if (user !== "editor") return error("请先输入密码开启编辑", 401);
  if (b.version !== board.version)
    return reply(
      {
        ...board,
        roster,
        seedGenders,
        user,
        message: "名单刚有更新，已同步，请重新操作",
      },
      409,
    );
  if (b.action === "export") {
    const sheets = groups.map((group) => ({
      name: group + "组",
      rows: [
        ["名次", "队名", "总成绩", "队长", ...events, "未分配项目的队员"],
        ...standings(board.teams.filter((t) => t.group === group))
          .filter((row) => !row.test)
          .map(({ team, rank, score }) => [
            rank?.toString() ?? "—", team.name, score,
            roster[team.captain ?? ""] ?? "",
            ...events.map((event) => roster[team.slots[team.assignments.indexOf(event)]] ?? ""),
            team.slots.filter((id, i) => id && !team.assignments[i]).map((id) => roster[id]).join("、"),
          ]),
      ],
    }));
    return new NextResponse(new Uint8Array(createWorkbook(sheets)), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Cache-Control": "private, no-store",
      },
    });
  }
  const team = board.teams.find((t) => t.id === b.team);
  if (b.action === "addPlayer") {
    const name = typeof b.name === "string" ? b.name.trim() : "";
    if (!name || name.length > 30 || !["男", "女", "未知"].includes(b.gender))
      return error("请输入不超过 30 字的姓名并选择性别");
    const id = "C" + randomUUID();
    board.customRoster ??= {};
    board.customRoster[id] = name;
    board.genders ??= {};
    board.genders[id] = b.gender;
    roster[id] = name;
  } else if (
    b.action === "gender" &&
    valid(b.id) &&
    ["男", "女", "未知"].includes(b.gender)
  ) {
    board.genders ??= {};
    board.genders[b.id] = b.gender;
  } else if (
    ["joinPool", "leavePool", "poolSkill", "poolScores"].includes(b.action) &&
    valid(b.id) &&
    groups.includes(b.group)
  ) {
    board.pools ??= {};
    const pool = (board.pools[b.group] ??= {});
    const skills = pool[b.id];
    if (b.action === "joinPool") {
      if (skills) return error("该选手已在本组配对池中");
      const joined = board.teams.filter((t) => t.slots.includes(b.id));
      if (joined.some((t) => t.group === b.group))
        return error("该选手在本组已有队伍");
      if (
        joined.length >= 2 ||
        joined.some((t) => t.group !== "混合" && b.group !== "混合")
      )
        return error("该选手无法再参加此组");
      pool[b.id] = [];
    } else if (!skills) return error("请先加入配对池");
    else if (b.action === "leavePool") delete pool[b.id];
    else if (b.action === "poolScores") {
      if (!skills.length) return error("请先选择优势项目");
      board.scores ??= {};
      const scores = (board.scores[b.id] ??= {});
      for (const event of skills) {
        const value = b.scores?.[event];
        if (value === "") delete scores[event];
        else if (
          typeof value === "string" &&
          /^\d{1,5}(?:\.\d{1,2})?$/.test(value) &&
          Number(value) > 0
        )
          scores[event] = Number(value).toFixed(2);
        else return error("请输入大于 0 的秒数，最多保留两位小数");
      }
    } else if (!events.includes(b.event)) return error("无效项目");
    else if (skills.includes(b.event))
      pool[b.id] = skills.filter((event) => event !== b.event);
    else if (skills.length >= 3) return error("最多选择三个优势项目");
    else skills.push(b.event);
  } else if (b.action === "create" && groups.includes(b.group)) {
    const name = typeof b.name === "string" ? b.name.trim() : "";
    if (
      !name ||
      name.length > 20 ||
      board.teams.some((t) => t.group === b.group && t.name === name)
    )
      return error("队名不能为空、重复或超过 20 字");
    board.teams.unshift({
      id: randomUUID(),
      group: b.group,
      name,
      assignments: events.map(() => ""),
      slots: events.map(() => ""),
    });
  } else if (team && b.action === "delete") {
    board.teams = board.teams.filter((t) => t !== team);
  } else if (team && b.action === "totalScore") {
    if (typeof b.score !== "string" || b.score.trim().length > 20)
      return error("成绩不能超过 20 个字符");
    try {
      const result = b.score.trim() ? parseResultInput(b.score) : null;
      if (result === 0) return error("总成绩必须大于 0");
      team.totalScore = result === null ? "" : formatResult(result);
    } catch {
      return error("请输入有效成绩，例如 1:23.45、83.45、DNF 或 DNS");
    }
  } else if (team && b.action === "assign") {
    const index = team.slots.indexOf(b.id);
    if (!valid(b.id) || index < 0) return error("请先将选手加入本队");
    if (b.event !== "" && !events.includes(b.event)) return error("无效项目");
    const previous = team.assignments.indexOf(b.event);
    if (b.event && previous >= 0)
      team.assignments[previous] = team.assignments[index];
    team.assignments[index] = b.event;
  } else if (team && b.action === "captain") {
    if (b.id !== "" && (!valid(b.id) || !team.slots.includes(b.id)))
      return error("请先将队长加入本队");
    team.captain = b.id;
  } else if (team && b.action === "move") {
    const source = board.teams.find((t) => t.id === b.sourceTeam);
    if (
      !source ||
      !Number.isInteger(b.sourceIndex) ||
      !events[b.sourceIndex] ||
      !Number.isInteger(b.index) ||
      !events[b.index]
    )
      return error("无效位置");
    const moving = source.slots[b.sourceIndex];
    const displaced = team.slots[b.index];
    if (!valid(moving) || moving !== b.id)
      return error("队员已变化，请同步后重试");
    if (source === team && b.sourceIndex === b.index) return view();
    if (!displaced) {
      team.assignments[b.index] =
        source === team ? source.assignments[b.sourceIndex] : "";
      source.assignments[b.sourceIndex] = "";
    }
    source.slots[b.sourceIndex] = displaced || "";
    team.slots[b.index] = moving;
    for (const id of [moving, displaced].filter(Boolean)) {
      const joined = board.teams.filter((t) => t.slots.includes(id));
      if (
        joined.length > 2 ||
        new Set(joined.map((t) => t.group)).size !== joined.length ||
        (joined.some((t) => t.group === "男子") &&
          joined.some((t) => t.group === "女子")) ||
        joined.some((t) => t.slots.filter((slot) => slot === id).length > 1)
      )
        return error("调整后选手不能在同组重复或超过两个组别");
    }
    if (source.captain && !source.slots.includes(source.captain))
      source.captain = "";
    if (team.captain && !team.slots.includes(team.captain)) team.captain = "";
  } else if (
    team &&
    b.action === "place" &&
    Number.isInteger(b.index) &&
    events[b.index]
  ) {
    if (b.id !== "") {
      if (!valid(b.id)) return error("无效选手");
      if (team.slots[b.index]) return error("请先移除原队员");
      const joined = board.teams.filter((t) => t.slots.includes(b.id));
      if (joined.length >= 2) return error("每人最多参加两个组别");
      if (joined.some((t) => t.group === team.group))
        return error("该选手已在本组队伍中");
      if (joined.some((t) => t.group !== "混合" && team.group !== "混合"))
        return error("不能同时参加男子组和女子组");
    }
    const previous = team.slots[b.index];
    team.slots[b.index] = b.id;
    team.assignments[b.index] = "";
    if (previous && team.captain === previous) team.captain = "";
  } else return error("无效操作");
  // A move may put two different players into new teams.
  for (const t of board.teams) {
    for (const id of t.slots) {
      if (!id) continue;
      delete board.pools?.[t.group]?.[id];
      if (t.group !== "混合")
        delete board.pools?.[t.group === "男子" ? "女子" : "男子"]?.[id];
    }
  }
  board.version++;
  const temp = file + ".tmp.json";
  writeFileSync(temp, JSON.stringify(board), { mode: 0o600 });
  renameSync(temp, file);
  return view();
}
