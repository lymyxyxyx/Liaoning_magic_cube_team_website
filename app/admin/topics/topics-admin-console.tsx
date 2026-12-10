"use client";

import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { Field } from "@/components/field";

type TopicLink = { label: string; href: string };
type TopicSection = { heading: string; body: string };
type TopicGalleryImage = { url: string; caption?: string };

type Topic = {
  id: string;
  slug: string;
  title: string;
  label?: string;
  summary: string;
  cover?: string;
  relatedCompetitions: string[];
  relatedNews: string[];
  gallery: TopicGalleryImage[];
  sections: TopicSection[];
  links: TopicLink[];
  published: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
  _isNew?: boolean;
};

function createDraft(): Topic {
  const now = new Date().toISOString();
  return {
    id: `topic-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    slug: "",
    title: "",
    summary: "",
    relatedCompetitions: [],
    relatedNews: [],
    gallery: [],
    sections: [{ heading: "", body: "" }],
    links: [],
    published: true,
    order: 0,
    createdAt: now,
    updatedAt: now,
    _isNew: true
  };
}

function csv(value: string[]) {
  return value.join(", ");
}

function parseCsv(value: string): string[] {
  return Array.from(new Set(value.split(/[,，\s]+/).map((part) => part.trim()).filter(Boolean)));
}

export function TopicsAdminConsole() {
  const [items, setItems] = useState<Topic[]>([]);
  const [status, setStatus] = useState("读取中…");
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/admin/topics");
        if (!response.ok) throw new Error("读取失败");
        const data = await response.json();
        setItems(Array.isArray(data.topics) ? data.topics : []);
        setStatus("");
      } catch {
        setStatus("读取专题失败，请刷新重试。");
      }
    })();
  }, []);

  function update(id: string, patch: Partial<Topic>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function updateSection(id: string, index: number, patch: Partial<TopicSection>) {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, sections: item.sections.map((section, i) => (i === index ? { ...section, ...patch } : section)) }
          : item
      )
    );
  }

  function updateLink(id: string, index: number, patch: Partial<TopicLink>) {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, links: item.links.map((link, i) => (i === index ? { ...link, ...patch } : link)) }
          : item
      )
    );
  }

  function updateGallery(id: string, index: number, patch: Partial<TopicGalleryImage>) {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              gallery: item.gallery.map((image, i) => (i === index ? { ...image, ...patch } : image))
            }
          : item
      )
    );
  }

  async function saveItem(item: Topic) {
    setSavingId(item.id);
    setStatus(item._isNew ? "创建中…" : "保存中…");
    try {
      const { _isNew, ...payload } = item;
      const response = await fetch(_isNew ? "/api/admin/topics" : `/api/admin/topics/${item.id}`, {
        method: _isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.message || "保存失败");
      setItems((current) => current.map((entry) => (entry.id === item.id ? (data.topic as Topic) : entry)));
      setStatus(_isNew ? "已创建。" : "已保存。");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "保存失败。");
    } finally {
      setSavingId(null);
    }
  }

  async function removeItem(item: Topic) {
    if (!window.confirm(`确认删除专题「${item.title || "未命名"}」？此操作不可恢复。`)) return;
    if (item._isNew) {
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      return;
    }
    setSavingId(item.id);
    setStatus("删除中…");
    try {
      const response = await fetch(`/api/admin/topics/${item.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || "删除失败");
      }
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      setStatus("已删除。");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "删除失败。");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <section className="container section">
      <div className="news-admin-toolbar">
        <button className="button" type="button" onClick={() => setItems((current) => [createDraft(), ...current])}>
          <Plus size={16} />
          新增专题
        </button>
        {status ? <span className="news-admin-status">{status}</span> : null}
      </div>

      {items.length === 0 ? (
        <div className="news-empty">还没有专题，点击「新增专题」开始。</div>
      ) : (
        <div className="news-admin-list">
          {items.map((item) => (
            <div className="news-admin-card" key={item.id}>
              <div className="news-admin-card-head">
                <strong>{item.title || "（未命名专题）"}</strong>
                <span className="news-admin-card-actions">
                  <button
                    className="button button--sm"
                    type="button"
                    onClick={() => saveItem(item)}
                    disabled={savingId === item.id}
                  >
                    <Save size={14} />
                    {savingId === item.id ? "…" : item._isNew ? "创建" : "保存"}
                  </button>
                  <button
                    className="news-admin-delete"
                    type="button"
                    onClick={() => removeItem(item)}
                    aria-label="删除"
                    disabled={savingId === item.id}
                  >
                    <Trash2 size={15} />
                  </button>
                </span>
              </div>

              <div className="form-grid">
                <Field label="标题" value={item.title} onChange={(v) => update(item.id, { title: v })} full />
                <Field label="眉标（如：省级赛事）" value={item.label || ""} onChange={(v) => update(item.id, { label: v })} />
                <Field label="slug（网址，小写字母/数字/连字符）" value={item.slug} onChange={(v) => update(item.id, { slug: v })} />
                <Field label="排序权重（越大越靠前）" type="number" value={String(item.order)} onChange={(v) => update(item.id, { order: Number(v) || 0 })} />
                <Field label="封面图 URL（可选）" value={item.cover || ""} onChange={(v) => update(item.id, { cover: v })} />
                <Field label="摘要" value={item.summary} onChange={(v) => update(item.id, { summary: v })} full textarea />
                <Field
                  label="关联赛事 slug（逗号分隔）"
                  value={csv(item.relatedCompetitions)}
                  onChange={(v) => update(item.id, { relatedCompetitions: parseCsv(v) })}
                  full
                  placeholder="wca-shenyang-cubing-league-3x3-iv-2026, ..."
                />
                <Field
                  label="关联新闻 slug（逗号分隔）"
                  value={csv(item.relatedNews)}
                  onChange={(v) => update(item.id, { relatedNews: parseCsv(v) })}
                  full
                />
              </div>

              {/* 章节（Markdown） */}
              <div className="topic-admin-block">
                <div className="topic-admin-block-head">
                  <strong>内容章节</strong>
                  <button
                    className="button button--sm"
                    type="button"
                    onClick={() => update(item.id, { sections: [...item.sections, { heading: "", body: "" }] })}
                  >
                    <Plus size={13} />
                    加章节
                  </button>
                </div>
                {item.sections.map((section, index) => (
                  <div className="topic-admin-section" key={index}>
                    <div className="topic-admin-section-head">
                      <input
                        value={section.heading}
                        placeholder="章节标题"
                        onChange={(event) => updateSection(item.id, index, { heading: event.target.value })}
                      />
                      <button
                        className="news-admin-delete"
                        type="button"
                        aria-label="删除章节"
                        onClick={() =>
                          update(item.id, { sections: item.sections.filter((_, i) => i !== index) })
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <textarea
                      value={section.body}
                      placeholder={"章节正文（Markdown）\n\n- 支持标题、列表、表格、链接"}
                      rows={5}
                      onChange={(event) => updateSection(item.id, index, { body: event.target.value })}
                    />
                  </div>
                ))}
              </div>

              {/* 站内/外链 */}
              <div className="topic-admin-block">
                <div className="topic-admin-block-head">
                  <strong>入口链接</strong>
                  <button
                    className="button button--sm"
                    type="button"
                    onClick={() => update(item.id, { links: [...item.links, { label: "", href: "" }] })}
                  >
                    <Plus size={13} />
                    加链接
                  </button>
                </div>
                {item.links.map((link, index) => (
                  <div className="topic-admin-link" key={index}>
                    <input
                      value={link.label}
                      placeholder="按钮文字"
                      onChange={(event) => updateLink(item.id, index, { label: event.target.value })}
                    />
                    <input
                      value={link.href}
                      placeholder="/national-events 或 https://…"
                      onChange={(event) => updateLink(item.id, index, { href: event.target.value })}
                    />
                    <button
                      className="news-admin-delete"
                      type="button"
                      aria-label="删除链接"
                      onClick={() => update(item.id, { links: item.links.filter((_, i) => i !== index) })}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {/* 图集 */}
              <div className="topic-admin-block">
                <div className="topic-admin-block-head">
                  <strong>图集</strong>
                  <button
                    className="button button--sm"
                    type="button"
                    onClick={() => update(item.id, { gallery: [...item.gallery, { url: "" }] })}
                  >
                    <Plus size={13} />
                    加图片
                  </button>
                </div>
                {item.gallery.map((image, index) => (
                  <div className="topic-admin-link" key={index}>
                    <input
                      value={image.url}
                      placeholder="图片 URL（/uploads/… 或 https://…）"
                      onChange={(event) => updateGallery(item.id, index, { url: event.target.value })}
                    />
                    <input
                      value={image.caption || ""}
                      placeholder="图注（可选）"
                      onChange={(event) => updateGallery(item.id, index, { caption: event.target.value })}
                    />
                    <button
                      className="news-admin-delete"
                      type="button"
                      aria-label="删除图片"
                      onClick={() => update(item.id, { gallery: item.gallery.filter((_, i) => i !== index) })}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <label className="news-admin-published">
                <input
                  type="checkbox"
                  checked={item.published}
                  onChange={(event) => update(item.id, { published: event.target.checked })}
                />
                已发布（取消勾选为草稿，前台不显示）
              </label>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
