"use client";
import { useEffect, useState } from "react";
import { events, groups, standings, type View } from "./model";
import { Download, GripVertical, Plus, RefreshCw, X } from "lucide-react";

async function request(action: string, body: object = {}) {
  const res = await fetch("/events/shenyang-34/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...body }),
  });
  if (action === "export" && res.ok) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await res.blob());
    link.download = "沈阳第34届魔方公开赛-团体成绩.xlsx";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    return { status: res.status, data: { ok: true } };
  }
  return { status: res.status, data: await res.json() };
}
export default function Lobby() {
  const [board, set] = useState<View | null>(null);
  const [savedScore, setSavedScore] = useState("");
  const [busy, lock] = useState(true);
  const [msg, say] = useState("");
  const [group, choose] = useState("混合");
  const [search, find] = useState("");
  const [overPool, hoverPool] = useState(false);
  const [pick, setPick] = useState("");
  const [project, setProject] = useState<{
    team: string;
    event: string;
  } | null>(null);
  function select(id: string) {
    setProject(null);
    setPick(id);
  }
  function chooseProject(team: string, event: string) {
    setPick("");
    setSource(null);
    setProject({ team, event });
  }
  const [source, setSource] = useState<{ team: string; index: number } | null>(
    null,
  );
  const [showLogin, setShowLogin] = useState(false);
  const [password, setPassword] = useState("");
  const [name, title] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [playerGender, setPlayerGender] = useState("未知");
  useEffect(() => {
    request("read")
      .then(({ data, status }) => {
        if (data.user) set(data);
        else if (status !== 401) say(data.message);
      })
      .catch(() => say("无法连接，请刷新"))
      .finally(() => lock(false));
  }, []);
  async function run(action: string, body: object = {}) {
    if (busy) return;
    lock(true);
    setSavedScore("");
    say("");
    try {
      const { data, status } = await request(action, {
        ...body,
        version: board?.version,
      });
      if (data.user) set(data);
      if (action === "login" && status === 200) {
        setShowLogin(false);
        setPassword("");
        const refreshed = await request("read");
        if (refreshed.data.user) set(refreshed.data);
      } else if (action === "logout" && status === 200) {
        select("");
        setSource(null);
        const refreshed = await request("read");
        if (refreshed.data.user) set(refreshed.data);
      } else if (status === 401 && action !== "login") {
        const refreshed = await request("read");
        if (refreshed.data.user) set(refreshed.data);
      }
      if (data.message) say(data.message);
      else if (action === "poolScores")
        setSavedScore(String((body as { id: string }).id));
      else if (action === "create") title("");
      else if (action === "addPlayer") {
        setPlayerName("");
        setPlayerGender("未知");
      }
      else if (
        [
          "assign",
          "place",
          "move",
          "captain",
          "joinPool",
          "leavePool",
          "delete",
        ].includes(action)
      ) {
        select("");
        setSource(null);
      }
    } catch {
      say("网络异常，请刷新核对保存结果");
    } finally {
      lock(false);
    }
  }
  if (!board)
    return (
      <div className="empty" role="status">
        {busy ? "正在读取名单…" : msg || "加载失败，请刷新重试。"}
      </div>
    );
  const { roster, teams, seedGenders } = board;
  const canEdit = board.user === "editor";

  const current = teams.filter((t) => t.group === group);
  const results = standings(current);
  const joined = (id: string) => teams.filter((t) => t.slots.includes(id));
  const ids = Object.keys(roster).filter((id) =>
    (id + roster[id]).includes(search.trim()),
  );
  const pool = board.pools?.[group] ?? {};
  const waiting = Object.keys(pool);
  const canJoin = (id: string) =>
    !!id && !pool[id] && !current.some((t) => t.slots.includes(id));
  function joinPool(id: string) {
    hoverPool(false);
    if (canEdit && Object.hasOwn(roster, id)) run("joinPool", { id, group });
  }
  return (
    <>
      <div className="bar">
        <span>每队 5 人，每人限报 2 组。</span>
        <div className="bar-actions">
          <button disabled={busy} onClick={() => run("read")}>
            <RefreshCw size={14} /> 同步名单
          </button>
          <div className="edit-menu">
            {canEdit ? (
              <button disabled={busy} onClick={() => run("logout")}>
                退出编辑
              </button>
            ) : (
              <button
                disabled={busy}
                onClick={() => {
                  setShowLogin(!showLogin);
                  say("");
                }}
              >
                编辑
              </button>
            )}
            {showLogin && !canEdit && (
              <form
                className="edit-popover"
                onSubmit={(e) => {
                  e.preventDefault();
                  run("login", { password });
                }}
              >
                <label htmlFor="sy34-password">编辑密码</label>
                <input
                  id="sy34-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoFocus
                />
                <button className="primary" disabled={busy}>
                  确认
                </button>
                {msg && <span role="alert">{msg}</span>}
              </form>
            )}
          </div>
        </div>
      </div>
      <div className="tabs">
        {groups.map((g) => (
          <button
            key={g}
            aria-pressed={g === group}
            onClick={() => {
              choose(g);
              setSource(null);
              select("");
              setSavedScore("");
              say("");
            }}
          >
            {g}组 <small>{teams.filter((t) => t.group === g).length}</small>
          </button>
        ))}
        <span>{canEdit ? "编辑中，成绩需点击保存" : "输入密码后可编辑"}</span>
      </div>
      {msg && (
        <div className="notice" role="alert">
          {msg} <button onClick={() => say("")}>关闭</button>
        </div>
      )}
      <div className="workspace">
        <aside>
          <h2>
            选手名单{" "}
            <small>
              {search.trim()
                ? `找到 ${ids.length} 人`
                : `${ids.filter((id) => !id.startsWith("T")).length} 人 + 10 个测试号`}
            </small>
          </h2>
          <div className="tools">
            <input
              placeholder="姓名或编号"
              aria-label="搜索选手"
              value={search}
              onChange={(e) => find(e.target.value)}
            />
          </div>
          {canEdit && (
            <form
              className="add-player"
              onSubmit={(e) => {
                e.preventDefault();
                run("addPlayer", { name: playerName, gender: playerGender });
              }}
            >
              <input
                aria-label="新增选手姓名"
                placeholder="添加未报名选手"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={30}
                required
              />
              <select aria-label="新增选手性别" value={playerGender} onChange={(e) => setPlayerGender(e.target.value)}>
                <option>未知</option><option>男</option><option>女</option>
              </select>
              <button className="primary" disabled={busy}>添加</button>
            </form>
          )}
          <div className="people">
            {ids.map((id) => (
              <div
                className="person"
                key={id}
                data-picked={pick === id}
                draggable={canEdit && !busy}
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", id);
                  select(id);
                  setSource(null);
                }}
              >
                <div className="row">
                  <button
                    disabled={busy || !canEdit}
                    onClick={() => {
                      select(id === pick ? "" : id);
                      setSource(null);
                    }}
                  >
                    <GripVertical size={15} />
                    <small>{id.startsWith("C") ? "自行添加" : "#" + id}</small> {roster[id]}
                  </button>
                  <label className="gender-select">
                    （
                    <select
                      aria-label={roster[id] + "的性别"}
                      disabled={busy || !canEdit}
                      value={board.genders?.[id] ?? seedGenders[id] ?? "未知"}
                      onChange={(e) =>
                        run("gender", { id, gender: e.target.value })
                      }
                    >
                      <option>未知</option>
                      <option>男</option>
                      <option>女</option>
                    </select>
                    ）
                  </label>
                  <small>
                    {joined(id)
                      .map((t) => t.group)
                      .join(" / ") || (pool[id] ? "待配对" : "未入队")}
                  </small>
                </div>
              </div>
            ))}
            {!ids.length && <p>没有匹配的选手</p>}
          </div>
        </aside>
        <div className="squads">
          <section className="standings" aria-label={group + "组排名"}>
            <h2>
              {group}组排名
              {canEdit && (
                <button disabled={busy} onClick={() => run("export")}>
                  <Download size={15} /> 导出三组成绩
                </button>
              )}
            </h2>
            {results.length ? (
              <table>
                <thead>
                  <tr><th>名次</th><th>队名</th><th>队长</th><th>总成绩</th></tr>
                </thead>
                <tbody>
                  {results.map(({ team, score, rank, test }) => (
                    <tr key={team.id} data-podium={rank !== null && rank <= 3}>
                      <td>{test ? "测试" : rank ?? "—"}</td>
                      <td><a href={"#team-" + team.id}>{team.name}</a></td>
                      <td>{roster[team.captain ?? ""] || "—"}</td>
                      <td>{score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p>本组暂无队伍</p>}
            <p>按已保存成绩排名，同分并列。含测试号的队伍不排名、不导出。</p>
          </section>
          <section
            className="match-pool"
            aria-label={group + "组配对池"}
            data-over={overPool}
            onDragOver={(e) => {
              if (canEdit) {
                e.preventDefault();
                hoverPool(true);
              }
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null))
                hoverPool(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              joinPool(e.dataTransfer.getData("text/plain"));
            }}
          >
            <h2>
              {group}组配对池<small>{waiting.length} 人</small>
            </h2>
            {canEdit && (
              <div className="pool-drop">
                <span>拖入未组队的选手，再选优势项目（最多 3 项）</span>
                {canJoin(pick) && (
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() => joinPool(pick)}
                  >
                    加入配对池 · {roster[pick]}
                  </button>
                )}
              </div>
            )}
            {!canEdit && !waiting.length && <p>暂无待配对选手</p>}
            {waiting.map((id) => (
              <div
                key={group + id}
                className="pool-entry"
                data-picked={pick === id}
              >
                <button
                  className="pool-name"
                  disabled={!canEdit || busy}
                  draggable={canEdit && !busy}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", id);
                    select(id);
                    setSource(null);
                  }}
                  onClick={() => {
                    select(pick === id ? "" : id);
                    setSource(null);
                  }}
                >
                  {canEdit && <GripVertical size={15} />}
                  {roster[id]}（
                  {board.genders?.[id] ?? seedGenders[id] ?? "未知"}）
                </button>
                {canEdit ? (
                  <div className="tags">
                    {events.map((event) => {
                      const chosen = pool[id].includes(event);
                      return (
                        <button
                          key={event}
                          disabled={busy || (!chosen && pool[id].length >= 3)}
                          aria-pressed={chosen}
                          onClick={() => run("poolSkill", { group, id, event })}
                        >
                          {event}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <small>
                    {pool[id]
                      .map((event) => {
                        const score = board.scores?.[id]?.[event];
                        return score ? event + " " + score + " 秒" : event;
                      })
                      .join("、") || "未标记优势项目"}
                  </small>
                )}
                {canEdit && (
                  <button
                    className="leave-pool"
                    disabled={busy}
                    aria-label={"移出配对池 " + roster[id]}
                    onClick={() => run("leavePool", { group, id })}
                  >
                    <X size={16} />
                  </button>
                )}
                {canEdit && pool[id].length > 0 && (
                  <form
                    className="pool-scores"
                    onChange={() => setSavedScore("")}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const scores = Object.fromEntries(
                        new FormData(e.currentTarget),
                      );
                      run("poolScores", { group, id, scores });
                    }}
                  >
                    {pool[id].map((event) => {
                      const value = board.scores?.[id]?.[event] ?? "";
                      return (
                        <label key={event + value}>
                          {event}
                          <input
                            aria-label={roster[id] + event + "成绩（秒）"}
                            name={event}
                            type="number"
                            inputMode="decimal"
                            min="0.01"
                            max="99999.99"
                            step="0.01"
                            placeholder="选填"
                            defaultValue={value}
                            disabled={busy}
                          />
                          秒
                        </label>
                      );
                    })}
                    <button type="submit" disabled={busy}>
                      保存成绩
                    </button>
                    {savedScore === id && <span role="status">已保存</span>}
                  </form>
                )}
              </div>
            ))}
          </section>
          <h2>
            {group}组队伍{" "}
            <small>
              {current.length} 队，已满{" "}
              {current.filter((t) => t.slots.every(Boolean)).length} 队
            </small>
          </h2>
          {canEdit && (
            <form
              className="tools"
              onSubmit={(e) => {
                e.preventDefault();
                run("create", { group, name });
              }}
            >
              <input
                required
                maxLength={20}
                placeholder="输入队名"
                aria-label="队名"
                value={name}
                onChange={(e) => title(e.target.value)}
              />
              <button disabled={busy} className="primary">
                <Plus size={16} />
                建队
              </button>
            </form>
          )}
          {canEdit && (current.length > 0 || pick) && (
            <p role="status">
              {pick
                ? "已选 " + roster[pick] + "，点击队员空位或队长位置。"
                : "先把姓名拖入空位，再把项目拖给队员。也可以先点项目，再点姓名。"}
            </p>
          )}

          {!current.length && (
            <div className="empty">
              <strong>{group}组还没有队伍</strong>
              {canEdit && <p>输入队名建队，再把选手拖到空位。</p>}
              <div className="order">接力顺序　{events.join(" → ")}</div>
            </div>
          )}
          {current.map((t) => (
            <article key={t.id} id={"team-" + t.id}>
              <div className="row">
                <h2>{t.name}</h2>
                <b>{t.slots.filter(Boolean).length} / 5</b>
                {canEdit && (
                  <button
                    disabled={busy}
                    onClick={() => {
                      const members = t.slots
                        .filter(Boolean)
                        .map((id) => roster[id]);
                      const detail = members.length
                        ? `\n队员：${members.join("、")}\n删除后，队员可在本组重新组队，其他组别不受影响。`
                        : "";
                      if (
                        confirm(
                          `确定删除${t.group}组「${t.name}」？${detail}\n此操作无法撤销。`,
                        )
                      )
                        run("delete", { team: t.id });
                    }}
                  >
                    删除队伍
                  </button>
                )}
              </div>
              <div
                className="captain-slot"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData("text/plain");
                  if (canEdit && Object.hasOwn(roster, id))
                    run("captain", { team: t.id, id });
                }}
              >
                <span>队长</span>
                <button
                  disabled={!canEdit || !pick || busy}
                  onClick={() => run("captain", { team: t.id, id: pick })}
                >
                  {t.captain
                    ? roster[t.captain]
                    : pick
                      ? "+ 设为队长"
                      : canEdit
                        ? "拖入本队选手"
                        : "未指定"}
                </button>
                {canEdit && t.captain && (
                  <button
                    disabled={busy}
                    aria-label="移除队长"
                    onClick={() => run("captain", { team: t.id, id: "" })}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              {canEdit && (
                <div className="event-rack">
                  <span>待分配</span>
                  {events
                    .filter((event) => !t.assignments.includes(event))
                    .map((event) => (
                      <button
                        className="event-chip"
                        key={event}
                        disabled={busy}
                        draggable={!busy}
                        aria-pressed={
                          project?.team === t.id && project.event === event
                        }
                        onDragStart={(e) => {
                          e.dataTransfer.setData(
                            "application/x-sy34-event",
                            event,
                          );
                          chooseProject(t.id, event);
                        }}
                        onClick={() =>
                          project?.team === t.id && project.event === event
                            ? setProject(null)
                            : chooseProject(t.id, event)
                        }
                      >
                        {event}
                      </button>
                    ))}
                  {t.assignments.every(Boolean) && <small>已全部分配</small>}
                  {project?.team === t.id && (
                    <button onClick={() => setProject(null)}>取消选择</button>
                  )}
                </div>
              )}
              <div className="slots">
                {t.slots.map((id, index) => {
                  const event = t.assignments[index];
                  const assign = (value: string) =>
                    run("assign", { team: t.id, id, event: value });
                  const selected = project?.team === t.id ? project.event : "";
                  const place = (id: string) =>
                    run("place", { team: t.id, index, id });
                  return (
                    <div
                      key={index}
                      className="slot"
                      data-picked={!!pick && pick === id}
                      data-full={!!id}
                      onDragOver={(e) => {
                        e.preventDefault();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const value = e.dataTransfer.getData(
                          "application/x-sy34-event",
                        );
                        if (canEdit && value) {
                          if (!id) say("请先把选手拖入空位");
                          else if (selected !== value)
                            say("请在同一支队伍内分配项目");
                          else assign(value);
                          return;
                        }
                        const from = e.dataTransfer.getData("text/plain");
                        if (canEdit && Object.hasOwn(roster, from)) {
                          if (source)
                            run("move", {
                              team: t.id,
                              index,
                              id: from,
                              sourceTeam: source.team,
                              sourceIndex: source.index,
                            });
                          else if (!id) place(from);
                          else say("该位置已有选手，请从队伍中拖动以交换位置");
                        }
                      }}
                    >
                      <div className="assignment">
                        {canEdit && event ? (
                          <>
                            <button
                              draggable={!busy}
                              disabled={busy}
                              aria-pressed={selected === event}
                              onDragStart={(e) => {
                                e.dataTransfer.setData(
                                  "application/x-sy34-event",
                                  event,
                                );
                                chooseProject(t.id, event);
                              }}
                              onClick={() =>
                                selected === event
                                  ? setProject(null)
                                  : selected
                                    ? assign(selected)
                                    : chooseProject(t.id, event)
                              }
                            >
                              {event}
                            </button>
                            <button
                              disabled={busy}
                              aria-label={"取消分配" + event}
                              onClick={() => assign("")}
                            >
                              <X size={12} />
                            </button>
                          </>
                        ) : canEdit && id ? (
                          <button
                            disabled={busy || !selected}
                            onClick={() => assign(selected)}
                          >
                            {selected ? "分配" + selected : "项目待定"}
                          </button>
                        ) : (
                          <span>
                            {event || (id ? "项目待定" : "队员 " + (index + 1))}
                          </span>
                        )}
                      </div>
                      {id ? (
                        <b>
                          <button
                            draggable={canEdit && !busy}
                            disabled={busy || !canEdit}
                            aria-label={"选择" + roster[id]}
                            onDragStart={(e) => {
                              e.dataTransfer.setData("text/plain", id);
                              select(id);
                              setSource({ team: t.id, index });
                              e.stopPropagation();
                            }}
                            onClick={() => {
                              if (selected) return void assign(selected);
                              if (
                                source &&
                                pick &&
                                (source.team !== t.id || source.index !== index)
                              )
                                run("move", {
                                  team: t.id,
                                  index,
                                  id: pick,
                                  sourceTeam: source.team,
                                  sourceIndex: source.index,
                                });
                              else {
                                select(id);
                                setSource({ team: t.id, index });
                              }
                            }}
                          >
                            {!id.startsWith("C") && <span className="member-number">#{id}</span>}
                            {roster[id]}
                          </button>
                          {canEdit && (
                            <button
                              disabled={busy}
                              aria-label={"移除" + roster[id]}
                              onClick={() => place("")}
                            >
                              <X size={14} />
                            </button>
                          )}
                        </b>
                      ) : (
                        <button
                          disabled={!canEdit || !pick || busy}
                          onClick={() =>
                            source
                              ? run("move", {
                                  team: t.id,
                                  index,
                                  id: pick,
                                  sourceTeam: source.team,
                                  sourceIndex: source.index,
                                })
                              : place(pick)
                          }
                        >
                          {pick ? "+ 加入" : "空缺"}
                        </button>
                      )}
                    </div>
                  );
                })}
                <div className="team-score">
                  <div className="assignment">总成绩</div>
                  {canEdit ? (
                    <form
                      key={t.totalScore ?? ""}
                      onSubmit={(e) => {
                        e.preventDefault();
                        const score = new FormData(e.currentTarget).get("score");
                        run("totalScore", { team: t.id, score });
                      }}
                    >
                      <input
                        name="score"
                        aria-label={t.name + "总成绩"}
                        placeholder="1:23.45 / DNF"
                        title="输入秒数、分:秒，或 DNF、DNS；留空可清除"
                        defaultValue={t.totalScore ?? ""}
                        maxLength={20}
                        disabled={busy}
                      />
                      <button type="submit" disabled={busy}>保存</button>
                    </form>
                  ) : (
                    <span>{t.totalScore || "未录入"}</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
