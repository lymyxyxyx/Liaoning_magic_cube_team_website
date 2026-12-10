"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Plus, Save, Trash2 } from "lucide-react";
import { Field } from "@/components/field";
import { newsTags, type NewsItem } from "@/lib/news-types";
import { renderMarkdown } from "@/lib/markdown";

type Editable = NewsItem & { _isNew?: boolean };

function createDraft(): Editable {
  return {
    id: `news-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    slug: "",
    title: "",
    date: new Date().toISOString().slice(0, 10),
    summary: "",
    body: "",
    tag: "公告",
    tags: [],
    published: false,
    createdAt: new Date().toISOString(),
    _isNew: true
  };
}

function tagInputValue(item: NewsItem) {
  return [...(item.tag ? [item.tag] : []), ...(item.tags ?? [])].join(", ");
}

/** "公告, 沈阳" → { tag: "公告", tags: ["沈阳"] }；首项作为主分类。 */
function parseTags(value: string): Pick<NewsItem, "tag" | "tags"> {
  const parts = Array.from(new Set(value.split(/[,，]/).map((part) => part.trim()).filter(Boolean)));
  const [first, ...rest] = parts;
  return { tag: first || "", tags: rest };
}

export function NewsAdminConsole() {
  const [items, setItems] = useState<Editable[]>([]);
  const [status, setStatus] = useState("读取中…");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetId = useRef<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/admin/news");
        if (!response.ok) throw new Error("读取失败");
        const data = await response.json();
        setItems(Array.isArray(data.news) ? data.news : []);
        setStatus("");
      } catch {
        setStatus("读取新闻失败，请刷新重试。");
      }
    })();
  }, []);

  function update(id: string, patch: Partial<NewsItem>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function addItem() {
    setItems((current) => [createDraft(), ...current]);
  }

  async function saveItem(item: Editable) {
    setSavingId(item.id);
    setStatus(item._isNew ? "创建中…" : "保存中…");
    try {
      const { _isNew, ...payload } = item;
      const response = await fetch(_isNew ? "/api/admin/news" : `/api/admin/news/${item.id}`, {
        method: _isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.message || "保存失败");
      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id ? ({ ...(data.item as NewsItem) } as Editable) : entry
        )
      );
      setStatus(_isNew ? "已创建。" : "已保存。");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "保存失败。");
    } finally {
      setSavingId(null);
    }
  }

  async function removeItem(item: Editable) {
    if (!window.confirm(`确认删除「${item.title || "未命名新闻"}」？此操作不可恢复。`)) return;
    if (item._isNew) {
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      return;
    }
    setSavingId(item.id);
    setStatus("删除中…");
    try {
      const response = await fetch(`/api/admin/news/${item.id}`, { method: "DELETE" });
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

  function pickImage(id: string) {
    uploadTargetId.current = id;
    fileInputRef.current?.click();
  }

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    const targetId = uploadTargetId.current;
    event.target.value = "";
    if (!file || !targetId) return;
    setUploadingId(targetId);
    setStatus("上传图片中…");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "news");
      const response = await fetch("/api/admin/uploads", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.message || "上传失败");
      update(targetId, { cover: data.url });
      setStatus("封面已更新，记得保存。");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "上传失败。");
    } finally {
      setUploadingId(null);
    }
  }

  return (
    <section className="container section">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleUpload}
      />
      <div className="news-admin-toolbar">
        <button className="button" type="button" onClick={addItem}>
          <Plus size={16} />
          新增新闻
        </button>
        <span className="news-admin-status" role="status">{status || "新文章默认为草稿，保存后可随时编辑。"}</span>
      </div>

      <datalist id="news-tags">
        {newsTags.map((tag) => (
          <option key={tag} value={tag} />
        ))}
      </datalist>

      {items.length === 0 ? (
        <div className="news-empty">还没有新闻，点击「新增新闻」开始。</div>
      ) : (
        <div className="news-admin-list">
          {items.map((item) => (
            <details className="news-admin-card" key={item.id} open={item._isNew ? true : undefined}>
              <summary className="news-admin-summary">{item.title || "新文章"} <span>{item.published ? "已发布" : "草稿"}</span></summary>
              <div className="news-admin-card-head">
                <strong>
                  {item.pinned ? <span className="news-pin news-pin--admin">置顶</span> : null}
                  {item.title || "（未命名新闻）"}
                </strong>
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
                <Field label="日期" type="date" value={item.date} onChange={(v) => update(item.id, { date: v })} />
                <Field
                  label="标签（逗号分隔，首项为主分类）"
                  value={tagInputValue(item)}
                  onChange={(v) => update(item.id, parseTags(v))}
                  list="news-tags"
                />
                <Field
                  label="作者 / 署名（可选）"
                  value={item.author || ""}
                  onChange={(v) => update(item.id, { author: v })}
                />
              </div>
              <details className="news-admin-advanced">
                <summary>更多选项（封面、链接）</summary>
                <div className="form-grid">
                <Field
                  label="关联赛事 slug（可选）"
                  value={item.relatedCompetition || ""}
                  onChange={(v) => update(item.id, { relatedCompetition: v })}
                  placeholder="如 wca-shenyang-cubing-league-3x3-iv-2026"
                />
                <Field
                  label="自定义链接 slug（可留空，用于网址）"
                  value={item.slug}
                  onChange={(v) => update(item.id, { slug: v })}
                  placeholder="如 2026-shenyang-open"
                />
                <div className="field full">
                  <span className="field-label">封面图</span>
                  <div className="news-admin-cover">
                    {item.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.cover} alt="" />
                    ) : null}
                    <button
                      className="button button--sm"
                      type="button"
                      onClick={() => pickImage(item.id)}
                      disabled={uploadingId === item.id}
                    >
                      <ImagePlus size={14} />
                      {uploadingId === item.id ? "上传中…" : item.cover ? "更换封面" : "上传封面"}
                    </button>
                    <input
                      className="news-admin-cover-url"
                      value={item.cover || ""}
                      onChange={(event) => update(item.id, { cover: event.target.value })}
                      placeholder="或直接填写图片 URL"
                    />
                  </div>
                </div>
                </div>
              </details>
              <div className="form-grid">
                <Field
                  label="摘要"
                  value={item.summary}
                  onChange={(v) => update(item.id, { summary: v })}
                  full
                  textarea
                />
                <Field
                  label="正文（Markdown，支持标题/列表/表格/链接）"
                  value={item.body}
                  onChange={(v) => update(item.id, { body: v })}
                  full
                  textarea
                />
              </div>
              <details className="news-admin-advanced">
                <summary>原文链接（可选）</summary>
                <div className="form-grid">
                <Field
                  label="原文外链（可选）"
                  value={item.externalUrl || ""}
                  onChange={(v) => update(item.id, { externalUrl: v })}
                  full
                  placeholder="https://…"
                />
              </div>
              </details>
              <div className="news-admin-flags">
                <label className="news-admin-published">
                  <input
                    type="checkbox"
                    checked={item.published}
                    onChange={(event) => update(item.id, { published: event.target.checked })}
                  />
                  已发布（取消勾选为草稿，前台不显示）
                </label>
                <label className="news-admin-published">
                  <input
                    type="checkbox"
                    checked={item.pinned === true}
                    onChange={(event) => update(item.id, { pinned: event.target.checked })}
                  />
                  置顶（排在所有新闻最前）
                </label>
              </div>
              <button className="button" type="button" onClick={() => saveItem(item)} disabled={savingId === item.id}>
                {savingId === item.id ? "保存中…" : item._isNew ? "保存新文章" : "保存修改"}
              </button>
              <button className="button button--ghost news-admin-preview-button" type="button" onClick={() => setPreviewId(previewId === item.id ? null : item.id)}>
                {previewId === item.id ? "收起预览" : "预览文章"}
              </button>
              {previewId === item.id ? (
                <div className="news-admin-preview">
                  <p className="news-admin-preview-label">文章预览 · 包含当前未保存的修改</p>
                  <article className="news-article">
                    <div className="news-article-meta">{item.tag ? <span className="news-tag">{item.tag}</span> : null}<span className="news-date">{item.date}</span>{item.author ? <span className="news-article-author">{item.author}</span> : null}</div>
                    <h1 className="news-article-title">{item.title || "文章标题"}</h1>
                    {item.summary ? <p className="news-article-summary">{item.summary}</p> : null}
                    {item.cover ? (
                      <div className="news-article-cover">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.cover} alt="" />
                      </div>
                    ) : null}
                    <div className="news-article-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(item.body) || "<p>正文待补充。</p>" }} />
                  </article>
                </div>
              ) : null}
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
