"use client";

import { ExternalLink, X } from "lucide-react";
import { useRef, useState } from "react";
import { type EditableCommercialTeam } from "@/lib/commercial-team-store";
import { type Person } from "@/lib/data";

type Props = {
  initialTeams: EditableCommercialTeam[];
  teamOptions: string[];
  wcaNameEntries: [string, string][];
  isAdmin: boolean;
};

type SubmissionDraft = {
  playerName: string;
  teamName: string;
  city: string;
  wcaId: string;
  mainEvent: string;
  bio: string;
  submitterRole: string;
  contact: string;
  note: string;
};

type MemberDraft = {
  name: string;
  gender: "男" | "女" | "";
  city: string;
  wcaId: string;
  mainEvent: string;
  bio: string;
  specialties: string;
};

const emptyMemberDraft: MemberDraft = { name: "", gender: "", city: "沈阳", wcaId: "", mainEvent: "", bio: "", specialties: "" };

const emptySubmissionDraft: SubmissionDraft = {
  playerName: "",
  teamName: "",
  city: "",
  wcaId: "",
  mainEvent: "",
  bio: "",
  submitterRole: "",
  contact: "",
  note: ""
};

export function CommercialTeamsClient({ initialTeams, teamOptions, wcaNameEntries, isAdmin: initialIsAdmin }: Props) {
  const wcaNames = new Map(wcaNameEntries);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [draft, setDraft] = useState<SubmissionDraft>({ ...emptySubmissionDraft, teamName: teamOptions[0] || "" });
  const [status, setStatus] = useState("");
  const [dialogStatus, setDialogStatus] = useState("");
  const [submissionSucceeded, setSubmissionSucceeded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAdmin, setIsAdmin] = useState(initialIsAdmin);
  const [adminPassword, setAdminPassword] = useState("");
  const [adminLoginStatus, setAdminLoginStatus] = useState("");
  const [adminLoggingIn, setAdminLoggingIn] = useState(false);

  const [memberDialog, setMemberDialog] = useState<"edit" | "create" | null>(null);
  const [memberDraft, setMemberDraft] = useState<MemberDraft>(emptyMemberDraft);
  const [memberTeamId, setMemberTeamId] = useState("");
  const [memberTargetId, setMemberTargetId] = useState("");
  const [memberSaving, setMemberSaving] = useState(false);
  const [memberDialogStatus, setMemberDialogStatus] = useState("");

  function updateDraft(patch: Partial<SubmissionDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
    setDialogStatus("");
  }

  async function adminLogin() {
    if (!adminPassword.trim()) return;
    setAdminLoggingIn(true);
    setAdminLoginStatus("");
    try {
      const response = await fetch("/api/commercial-admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: adminPassword })
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => null) as { message?: string };
        throw new Error(payload?.message || "登录失败");
      }
      setIsAdmin(true);
      setAdminPassword("");
    } catch (error) {
      setAdminLoginStatus(error instanceof Error ? error.message : "登录失败");
    } finally {
      setAdminLoggingIn(false);
    }
  }

  function openEditMember(teamId: string, member: Person) {
    setMemberDialog("edit");
    setMemberTeamId(teamId);
    setMemberTargetId(member.id);
    setMemberDraft({
      name: member.name,
      gender: member.gender || "",
      city: member.city || "",
      wcaId: member.wcaId || "",
      mainEvent: member.mainEvent || "",
      bio: member.bio || "",
      specialties: (member.specialties || []).join("、")
    });
    setMemberDialogStatus("");
  }

  function openCreateMember(teamId: string) {
    setMemberDialog("create");
    setMemberTeamId(teamId);
    setMemberTargetId("");
    setMemberDraft({ ...emptyMemberDraft });
    setMemberDialogStatus("");
  }

  async function saveMember() {
    setMemberSaving(true);
    setMemberDialogStatus("保存中...");
    try {
      const specialties = memberDraft.specialties.split(/[、,，]/).map((s) => s.trim()).filter(Boolean);
      const body = {
        teamId: memberTeamId,
        ...(memberDialog === "edit" ? { memberId: memberTargetId } : {}),
        name: memberDraft.name,
        gender: memberDraft.gender || undefined,
        city: memberDraft.city,
        wcaId: memberDraft.wcaId,
        mainEvent: memberDraft.mainEvent,
        bio: memberDraft.bio,
        specialties
      };
      const response = await fetch("/api/commercial-admin-specialties", {
        method: memberDialog === "edit" ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => null) as { message?: string };
        throw new Error(payload?.message || "保存失败");
      }
      setMemberDialog(null);
      window.location.reload();
    } catch (error) {
      setMemberDialogStatus(error instanceof Error ? error.message : "保存失败");
    } finally {
      setMemberSaving(false);
    }
  }

  async function submitProfile() {
    if (!draft.playerName.trim() || !draft.bio.trim()) {
      setDialogStatus("请填写选手姓名和简介内容。");
      return;
    }
    setIsSubmitting(true);
    setDialogStatus("提交中...");
    try {
      const response = await fetch("/api/commercial-profile-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft)
      });
      const payload = (await response.json()) as { message?: string };
      if (!response.ok) throw new Error(payload.message || "提交失败。");
      setStatus("已提交，管理员审核后会更新展示。");
      setDialogStatus("");
      setSubmissionSucceeded(true);
      setDraft({ ...emptySubmissionDraft, teamName: teamOptions[0] || "" });
    } catch (error) {
      setDialogStatus(error instanceof Error ? error.message : "提交失败，请稍后再试。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {isAdmin ? (
        <div className="weekly-admin-lock-panel" style={{ marginBottom: 16 }}>
          <strong>管理员模式</strong>
          <span>可以编辑成员信息和新建成员。</span>
          <form action="/api/commercial-admin-logout" method="post"><button className="button" type="submit">退出管理</button></form>
        </div>
      ) : (
        <details className="commercial-admin-access">
          <summary>管理员入口</summary>
          <div className="commercial-admin-login">
          <input type="password" placeholder="管理员密码" value={adminPassword} onChange={(e) => { setAdminPassword(e.target.value); setAdminLoginStatus(""); }} onKeyDown={(e) => { if (e.key === "Enter") adminLogin(); }} style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid var(--line)" }} />
          <button className="button" type="button" onClick={adminLogin} disabled={adminLoggingIn || !adminPassword.trim()}>{adminLoggingIn ? "登录中..." : "登录"}</button>
          {adminLoginStatus ? <span style={{ color: "var(--red)" }}>{adminLoginStatus}</span> : null}
          </div>
        </details>
      )}

      <div className="commercial-submission-panel">
        <div>
          <strong>成员简介补充</strong>
          <span>提交成员信息，管理员审核后更新。</span>
        </div>
        <button className="button primary" type="button" onClick={() => { setDialogStatus(""); setSubmissionSucceeded(false); setIsFormOpen(true); }}>
          提交成员简介
        </button>
      </div>
      {status ? <p className="commercial-submission-status">{status}</p> : null}

      {isFormOpen ? (
        <div className="commercial-submission-backdrop" role="presentation">
          <div className="commercial-submission-dialog" role="dialog" aria-modal="true" aria-label="提交成员简介">
            <div className="commercial-submission-dialog-head">
              <div>
                <strong>提交成员简介</strong>
                <span>只需填写选手姓名和简介内容，其他信息可选；联系方式仅后台可见。</span>
              </div>
              <button className="icon-button" type="button" onClick={() => { setIsFormOpen(false); setDialogStatus(""); setSubmissionSucceeded(false); }} aria-label="关闭"><X size={16} /></button>
            </div>
            {submissionSucceeded ? (
              <div className="commercial-submission-success" role="status">
                <strong>提交成功</strong>
                <span>信息已经进入后台待审核列表，管理员审核后会更新展示。</span>
                <button className="button primary" type="button" onClick={() => { setIsFormOpen(false); setSubmissionSucceeded(false); }}>知道了</button>
              </div>
            ) : (
              <>
                <div className="commercial-submission-form">
                  <label>选手姓名 <em>必填</em><input value={draft.playerName} onChange={(event) => updateDraft({ playerName: event.target.value })} /></label>
                  <label>所属战队<select value={draft.teamName} onChange={(event) => updateDraft({ teamName: event.target.value })}><option value="">不确定 / 暂不填写</option>{teamOptions.map((t) => <option key={t} value={t}>{t}</option>)}</select></label>
                  <label>城市<input value={draft.city} onChange={(event) => updateDraft({ city: event.target.value })} placeholder="如：沈阳，选填" /></label>
                  <label>WCA ID<input value={draft.wcaId} onChange={(event) => updateDraft({ wcaId: event.target.value })} placeholder="选填" /></label>
                  <label>主项<input value={draft.mainEvent} onChange={(event) => updateDraft({ mainEvent: event.target.value })} placeholder="如：三阶速拧，选填" /></label>
                  <label>提交人身份<select value={draft.submitterRole} onChange={(event) => updateDraft({ submitterRole: event.target.value })}><option value="">选填</option><option value="选手本人">选手本人</option><option value="家长">家长</option><option value="老师/教练">老师/教练</option><option value="战队管理员">战队管理员</option><option value="其他">其他</option></select></label>
                  <label className="commercial-submission-wide">联系方式<input value={draft.contact} onChange={(event) => updateDraft({ contact: event.target.value })} placeholder="微信、手机号或邮箱，选填，仅后台可见" /></label>
                  <label className="commercial-submission-wide">简介内容 <em>必填</em><textarea value={draft.bio} onChange={(event) => updateDraft({ bio: event.target.value })} placeholder="建议包含主项、代表成绩、战队身份等。涉及未成年人时请确认已获监护人同意。" /></label>
                  <label className="commercial-submission-wide">备注<textarea value={draft.note} onChange={(event) => updateDraft({ note: event.target.value })} placeholder="可填写证明链接、需要更正的原简介等，选填。" /></label>
                </div>
                {dialogStatus ? <p className="commercial-submission-dialog-status" role="alert">{dialogStatus}</p> : null}
                <div className="commercial-submission-actions">
                  <button className="button button--ghost" type="button" onClick={() => setIsFormOpen(false)} disabled={isSubmitting}>取消</button>
                  <button className="button primary" type="button" onClick={submitProfile} disabled={isSubmitting}>{isSubmitting ? "提交中" : "提交审核"}</button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}

      <div className="commercial-teams-list">
        {initialTeams.map((team) => (
          <TeamSection key={team.id} team={team} wcaNames={wcaNames} isAdmin={isAdmin} onEdit={openEditMember} onCreate={openCreateMember} />
        ))}
      </div>

      {memberDialog ? (
        <div className="commercial-submission-backdrop" role="presentation" onClick={() => setMemberDialog(null)}>
          <div className="commercial-submission-dialog" role="dialog" aria-modal="true" aria-label={memberDialog === "edit" ? "编辑成员" : "新建成员"} onClick={(e) => e.stopPropagation()}>
            <div className="commercial-submission-dialog-head">
              <div><strong>{memberDialog === "edit" ? "编辑成员" : "新建成员"}</strong><span>顿号分隔多个标签</span></div>
              <button className="icon-button" type="button" onClick={() => setMemberDialog(null)} aria-label="关闭"><X size={16} /></button>
            </div>
            <div className="commercial-submission-form">
              <label>姓名 <em>必填</em><input value={memberDraft.name} onChange={(e) => setMemberDraft((d) => ({ ...d, name: e.target.value }))} /></label>
              <label>性别<select value={memberDraft.gender} onChange={(e) => setMemberDraft((d) => ({ ...d, gender: e.target.value as "男" | "女" | "" }))}><option value="">未填</option><option value="男">男</option><option value="女">女</option></select></label>
              <label>城市<input value={memberDraft.city} onChange={(e) => setMemberDraft((d) => ({ ...d, city: e.target.value }))} /></label>
              <label>WCA ID<input value={memberDraft.wcaId} onChange={(e) => setMemberDraft((d) => ({ ...d, wcaId: e.target.value }))} placeholder="选填" /></label>
              <label>主项<input value={memberDraft.mainEvent} onChange={(e) => setMemberDraft((d) => ({ ...d, mainEvent: e.target.value }))} placeholder="如：三阶速拧" /></label>
              <label className="commercial-submission-wide">简介<textarea value={memberDraft.bio} onChange={(e) => setMemberDraft((d) => ({ ...d, bio: e.target.value }))} placeholder="选手简介" /></label>
              <label className="commercial-submission-wide">标签（顿号分隔）<input value={memberDraft.specialties} onChange={(e) => setMemberDraft((d) => ({ ...d, specialties: e.target.value }))} placeholder="如：三阶速拧、枫叶" /></label>
            </div>
            {memberDialogStatus ? <p className="commercial-submission-dialog-status" role="alert">{memberDialogStatus}</p> : null}
            <div className="commercial-submission-actions">
              <button className="button button--ghost" type="button" onClick={() => setMemberDialog(null)} disabled={memberSaving}>取消</button>
              <button className="button primary" type="button" onClick={saveMember} disabled={memberSaving || !memberDraft.name.trim()}>{memberSaving ? "保存中..." : "保存"}</button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

const announcements: Record<string, { image: string; date?: string; label?: string }> = {
    "2018WUMI02": { image: "/visuals/commercial-teams/wu-mingxuan-qiyi-announcement.jpeg", date: "2026-01-02", label: "2026年1月2日" },
    "2023SUNY03": { image: "/visuals/commercial-teams/sun-yanru-qiyi-announcement.jpeg", date: "2025-10-08", label: "2025年10月8日" },
    "ct-li-jing-hao-hld": { image: "/visuals/commercial-teams/li-jinghao-moyu-announcement.png", date: "2026-07-02", label: "2026年7月2日" },
    "2025WANG68": { image: "/visuals/commercial-teams/wang-shu-moyu-announcement.png", date: "2026-07-02", label: "2026年7月2日" },
    "ct-han-yu-xuan-hld": { image: "/visuals/commercial-teams/han-yuxuan-moyu-announcement.png", date: "2026-07-02", label: "2026年7月2日" },
    "2024JIAN08": { image: "/visuals/commercial-teams/jiang-minglang-moyu-announcement.png", date: "2026-07-02", label: "2026年7月2日" },
    "2024LIYI07": { image: "/visuals/commercial-teams/li-yitingyang-moyu-announcement.png", date: "2025-04-23", label: "2025年4月23日" },
    "2024LIZI01": { image: "/visuals/commercial-teams/li-zizhen-moyu-announcement.png", date: "2026-04-10", label: "2026年4月10日" },
    "2025XUYA01": { image: "/visuals/commercial-teams/xu-yaqian-gan-announcement.png", date: "2026-08-28", label: "2026年8月28日" },
    "2019HUAH03": { image: "/visuals/commercial-teams/huang-huining-gan-announcement.png", date: "2023-05-02", label: "2023年5月2日" },
    "2023GUOK01": { image: "/visuals/commercial-teams/guo-kaixi-gan-announcement.jpeg", date: "2024-06-05", label: "2024年6月5日" },
    "2023DONG20": { image: "/visuals/commercial-teams/dong-yize-gan-announcement.png", date: "2025-08-01", label: "2025年8月1日" },
    "2019FUHE01": { image: "/visuals/commercial-teams/fu-heyu-gan-announcement.png", date: "2024-04-02", label: "2024年4月2日" },
    "2017HANY01": { image: "/visuals/commercial-teams/han-yezhen-gan-announcement.jpeg", date: "2020-12-02", label: "2020年12月2日" },
    "2024LIZH03": { image: "/visuals/commercial-teams/li-zhaokun-gan-announcement.png", date: "2024-04-02", label: "2024年4月2日" },
    "2019GAOY03": { image: "/visuals/commercial-teams/gao-yunmiao-speed-ace-announcement.png", date: "2025-11-12", label: "2025年11月12日" },
    "2025GAOY04": { image: "/visuals/commercial-teams/gao-yuchen-speed-ace-announcement.png", date: "2026-05-04", label: "2026年5月4日" },
    "2024ZHEN13": { image: "/visuals/commercial-teams/zheng-mingzhu-speed-ace-announcement.png", date: "2024-03-04", label: "2024年3月4日" },
    "2023ZHAN76": { image: "/visuals/commercial-teams/zhang-handi-speed-ace-announcement.png", date: "2024-03-04", label: "2024年3月4日" },
    "2024HANM01": { image: "/visuals/commercial-teams/han-muyao-speed-ace-announcement.png", date: "2025-12-19", label: "2025年12月19日" },
    "2023XIAZ01": { image: "/visuals/commercial-teams/xia-zichen-speed-ace.png", date: "2025-11-12", label: "2025年11月12日" },
    "2025LIYO01": { image: "/visuals/commercial-teams/li-youxuan-speed-ace.png", date: "2025-11-12", label: "2025年11月12日" },
    "ct-huang-zi-mo": { image: "/visuals/commercial-teams/huang-zimo-speed-ace-announcement.png", date: "2026-11-04", label: "2026年11月4日" },
    "ct-tian-cheng-yun": { image: "/visuals/commercial-teams/tian-chengyun-speed-ace-announcement.png", date: "2026-11-09", label: "2026年11月9日" },
    "ct-yan-zheng-xun": { image: "/visuals/commercial-teams/yan-zhengxun-speed-ace-announcement.png", date: "2026-11-09", label: "2026年11月9日" },
    "2025ZHAH02": { image: "/visuals/commercial-teams/zhang-haobo-speed-ace-announcement.png", date: "2026-07-28", label: "2026年7月28日" },
    "2025YAOM01": { image: "/visuals/commercial-teams/yao-mengyu-speed-ace-announcement.png", date: "2026-07-28", label: "2026年7月28日" },
    "2025YUMA02": { image: "/visuals/commercial-teams/yu-maoyang-speed-ace-announcement.png", date: "2026-07-28", label: "2026年7月28日" },
    "2023ZHUF02": { image: "/visuals/commercial-teams/zhu-feiran-speed-ace-announcement.png", date: "2026-05-28", label: "2026年5月28日" },
    "ct-wang-hao-ze": { image: "/visuals/commercial-teams/wang-haoze-speed-ace-announcement.png", date: "2026-05-28", label: "2026年5月28日" },
    "2024LIYU06": { image: "/visuals/commercial-teams/li-yutong-speed-ace-announcement.png", date: "2025-12-24", label: "2025年12月24日" },
    "2024WANG65": { image: "/visuals/commercial-teams/wang-zihao-speed-ace-announcement.png", date: "2025-08-15", label: "2025年8月15日" },
    "2024WANG11": { image: "/visuals/commercial-teams/wang-guanze-speed-ace-announcement.png", date: "2025-05-29", label: "2025年5月29日" },
    "2024WANG59": { image: "/visuals/commercial-teams/wang-yitong-speed-ace-announcement.png", date: "2025-04-01", label: "2025年4月1日" },
    "2024HUAX01": { image: "/visuals/commercial-teams/hua-xia-speed-ace-announcement.png", date: "2025-06-03", label: "2025年6月3日" },
    "2023JINY04": { image: "/visuals/commercial-teams/jin-yilin-speed-ace-announcement.png", date: "2025-06-03", label: "2025年6月3日" },
    "2023MENG07": { image: "/visuals/commercial-teams/meng-sijun-speed-ace-announcement.png", date: "2025-05-20", label: "2025年5月20日" },
    "ct-liu-xin-tong": { image: "/visuals/commercial-teams/liu-xintong-speed-ace-announcement.png", date: "2026-10-17", label: "2026年10月17日" }
  };

function TeamSection({ team, wcaNames, isAdmin, onEdit, onCreate }: {
  team: EditableCommercialTeam;
  wcaNames: Map<string, string>;
  isAdmin: boolean;
  onEdit: (teamId: string, member: Person) => void;
  onCreate: (teamId: string) => void;
}) {
  const themeClass = `commercial-team-block--${team.id}`;
  const logo = getTeamLogo(team.id);
  const members = team.id === "gan-gurus" || team.id === "speed-ace-linghang" ? [...team.members].sort((a, b) => {
    const aDate = announcements[a.wcaId || a.id]?.date;
    const bDate = announcements[b.wcaId || b.id]?.date;
    return (aDate || "9999").localeCompare(bDate || "9999");
  }) : team.members;

  return (
    <div className={`commercial-team-block ${themeClass}`}>
      <div className="commercial-team-header">
        <div className="commercial-team-title">
          {team.sponsor && <span className="eyebrow">{team.sponsor}</span>}
          <h2>{team.name}</h2>
          <div className="commercial-team-stats">
            <span>{team.members.length} 名成员</span>
          </div>
        </div>
        <div className="commercial-team-logo" aria-label={`${team.sponsor || team.name} 品牌`}>
          {logo.image ? (
            // 官方 GANCUBE 网站提供的品牌图标。
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo.image} alt="GAN 品牌标志" />
          ) : null}
          <span className="commercial-team-logo-text">
            <strong>{logo.title}</strong>
            <small>{logo.caption}</small>
          </span>
        </div>
      </div>

      {team.id === "gan-gurus" ? <p className="commercial-team-description">GAN Gurus 是 GANCUBE 旗下的魔方速拧战队，汇聚来自世界各地的优秀选手。 <a href="https://www.gancube.cn/introduction/" target="_blank" rel="noopener noreferrer">了解战队 ↗</a></p> : null}
      {team.id === "speed-ace-linghang" || team.id === "speed-ace-qihang" ? <p className="commercial-team-description">宇宙爆速社（Speed ACE）是 GANCUBE 旗下的魔方战队。 <a href="https://www.gancube.cn/speedace/" target="_blank" rel="noopener noreferrer">官方介绍 ↗</a></p> : null}
      <div className="commercial-member-grid">
        {members.map((member) => (
          <MemberCard key={member.id} member={member} wcaName={member.wcaId ? wcaNames.get(member.wcaId) : undefined} isAdmin={isAdmin} teamId={team.id} onEdit={onEdit} />
        ))}
        {isAdmin ? (
          <div className="commercial-member-link">
            <button className="commercial-member-card" type="button" onClick={() => onCreate(team.id)} style={{ cursor: "pointer", border: "2px dashed var(--muted)", background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 120, color: "var(--muted)", fontSize: 14 }}>
              + 新建成员
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function getTeamLogo(teamId: string): { title: string; caption: string; image?: string } {
  switch (teamId) {
    case "gan-gurus": return { title: "GAN", caption: "品牌", image: "/brand-logos/gan-official.png" };
    case "speed-ace-linghang":
    case "speed-ace-qihang": return { title: "GAN", caption: "品牌 · 宇宙爆速社", image: "/brand-logos/gan-official.png" };
    case "mo-yu-team":
    case "meng-zhi-team":
    case "meng-zhi-city-alliance": return { title: "魔域文化", caption: "品牌" };
    case "future-stars-team": return { title: "奇艺魔方格", caption: "品牌" };
    default: return { title: "战队", caption: "成员" };
  }
}

function MemberCard({ member, wcaName, isAdmin, teamId, onEdit }: { member: Person; wcaName?: string; isAdmin: boolean; teamId: string; onEdit: (teamId: string, member: Person) => void }) {
  const imageDialog = useRef<HTMLDialogElement>(null);
  const cubingUrl = member.wcaId ? `https://cubing.com/results/person/${member.wcaId}` : member.wcaUrl;
  const announcement = ((teamId === "meng-zhi-city-alliance" && ["ct-han-yu-xuan-hld", "ct-li-jing-hao-hld"].includes(member.id)) || (teamId === "speed-ace-linghang" && member.id === "ct-liu-xin-tong") || (teamId === "speed-ace-qihang" && ["ct-wang-hao-ze", "ct-tian-cheng-yun", "ct-yan-zheng-xun", "ct-huang-zi-mo"].includes(member.id))) ? announcements[member.id] : member.wcaId && (teamId === "gan-gurus" || (teamId === "future-stars-team" && ["2023SUNY03", "2018WUMI02"].includes(member.wcaId)) || (teamId === "mo-yu-team" && member.wcaId === "2024LIZI01") || (teamId === "meng-zhi-team" && member.wcaId === "2024LIYI07") || (teamId === "meng-zhi-city-alliance" && ["2024JIAN08", "2025WANG68"].includes(member.wcaId)) || (teamId === "speed-ace-linghang" && ["2019GAOY03", "2025GAOY04", "2024ZHEN13", "2023ZHAN76", "2023XIAZ01", "2025LIYO01", "2024HANM01"].includes(member.wcaId)) || (teamId === "speed-ace-qihang" && ["2024WANG59", "2024HUAX01", "2023MENG07", "2024WANG11", "2023JINY04", "2024WANG65", "2024LIYU06", "2023ZHUF02", "2025ZHAH02", "2025YAOM01", "2025YUMA02"].includes(member.wcaId))) ? announcements[member.wcaId] : undefined;

  return (
    <div className="commercial-member-link">
      <div className="commercial-member-card">
        {announcement ? (
          <button type="button" className="commercial-announcement" onClick={() => imageDialog.current?.showModal()} aria-label={`查看${member.name}官宣完整海报`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={announcement.image} alt={`${member.name}官宣海报`} style={(["2025GAOY04", "2024HANM01", "2024WANG59", "2023MENG07", "2024WANG11", "2023JINY04", "2024HUAX01", "2024WANG65", "2024LIYU06", "2023ZHUF02", "2025ZHAH02", "2025YAOM01", "2025YUMA02"].includes(member.wcaId || "") || ["ct-liu-xin-tong", "ct-wang-hao-ze", "ct-tian-cheng-yun", "ct-yan-zheng-xun", "ct-huang-zi-mo"].includes(member.id)) ? { objectPosition: "22% 2%" } : undefined} />
            <span>{announcement.date ? <time dateTime={announcement.date}>官宣日期：{announcement.label}</time> : null}<small>点击查看完整海报</small></span>
          </button>
        ) : null}
        {announcement ? <dialog ref={imageDialog} className="commercial-image-dialog" onClick={(event) => { if (event.target === event.currentTarget) imageDialog.current?.close(); }}>
          <button type="button" className="commercial-image-close" onClick={() => imageDialog.current?.close()} aria-label="关闭图片预览">×</button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={announcement.image} alt={`${member.name}官宣完整海报`} />
        </dialog> : null}
        <div className="commercial-member-top">
          <div className="commercial-member-main">
            <strong>{member.name}</strong>
            <span className="commercial-member-meta">
              {member.gender ? <span>{member.gender}</span> : null}
              {member.city ? <span>{member.city}</span> : null}
            </span>
          </div>
          {cubingUrl ? (
            <a className="wca-id-badge" href={cubingUrl} referrerPolicy="no-referrer" target="_blank" rel="noopener noreferrer" title={wcaName}>
              <ExternalLink size={11} />
              {member.wcaId || "WCA"}
            </a>
          ) : null}
        </div>
        {member.bio && <details className="commercial-bio-details"><summary>选手简介</summary><p className="commercial-member-bio">{member.bio}</p></details>}
        {member.specialties && member.specialties.length > 0 && (
          <div className="commercial-member-tags">
            {member.specialties.map((tag) => (
              <span key={tag} className="commercial-member-tag">{tag}</span>
            ))}
          </div>
        )}
        {isAdmin ? (
          <button className="button" type="button" onClick={() => onEdit(teamId, member)} style={{ marginTop: 8, fontSize: 12, padding: "4px 10px" }}>
            编辑
          </button>
        ) : null}
      </div>
    </div>
  );
}
