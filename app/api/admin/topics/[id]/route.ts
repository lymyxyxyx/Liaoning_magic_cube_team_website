import { NextRequest, NextResponse } from "next/server";
import { deleteTopic, saveTopic, type Topic } from "@/lib/topic-store";

// Session-gated by middleware (/api/admin/*). Create (POST) / update (PATCH) / delete (DELETE).
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

function validate(payload: Partial<Topic> | null): string | null {
  if (!payload || typeof payload !== "object") return "专题数据不正确";
  if (payload.title !== undefined && (typeof payload.title !== "string" || !payload.title.trim())) {
    return "标题不能为空";
  }
  if (payload.title && payload.title.length > 120) return "标题过长";
  if (payload.summary !== undefined && typeof payload.summary !== "string") return "摘要格式不正确";
  if (payload.summary && payload.summary.length > 2000) return "摘要过长";
  if (payload.slug !== undefined && typeof payload.slug !== "string") return "slug 格式不正确";
  if (payload.slug && !/^[a-z0-9-]*$/.test(payload.slug)) return "slug 只能包含小写字母、数字和连字符";
  if (payload.sections !== undefined) {
    if (!Array.isArray(payload.sections) || payload.sections.length > 40) return "章节不正确";
    if (!payload.sections.every((section) => typeof section.heading === "string" && typeof section.body === "string")) {
      return "章节格式不正确";
    }
  }
  if (payload.gallery !== undefined) {
    if (!Array.isArray(payload.gallery) || payload.gallery.length > 60) return "图集不正确";
    if (!payload.gallery.every((image) => image && typeof image.url === "string")) return "图集格式不正确";
  }
  if (payload.links !== undefined) {
    if (!Array.isArray(payload.links) || payload.links.length > 20) return "链接不正确";
    if (!payload.links.every((link) => link && typeof link.label === "string" && typeof link.href === "string")) {
      return "链接格式不正确";
    }
  }
  if (payload.relatedCompetitions !== undefined && !Array.isArray(payload.relatedCompetitions)) {
    return "关联赛事格式不正确";
  }
  if (payload.relatedNews !== undefined && !Array.isArray(payload.relatedNews)) {
    return "关联新闻格式不正确";
  }
  return null;
}

export async function POST(request: NextRequest) {
  const payload = (await request.json().catch(() => null)) as Partial<Topic> | null;
  const error = validate(payload);
  if (error) return NextResponse.json({ message: error }, { status: 400 });
  try {
    const topic = await saveTopic(payload as Partial<Topic>);
    return NextResponse.json({ topic }, { status: 201 });
  } catch (err) {
    console.error("admin topic create failed", err);
    return NextResponse.json({ message: err instanceof Error ? err.message : "创建专题失败" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const payload = (await request.json().catch(() => null)) as Partial<Topic> | null;
  const error = validate(payload);
  if (error) return NextResponse.json({ message: error }, { status: 400 });
  try {
    const topic = await saveTopic({ ...payload, id });
    return NextResponse.json({ topic });
  } catch (err) {
    console.error("admin topic update failed", err);
    const message = err instanceof Error ? err.message : "保存专题失败";
    return NextResponse.json({ message }, { status: message.includes("slug") ? 409 : 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  try {
    const removed = await deleteTopic(id);
    if (!removed) return NextResponse.json({ message: "专题不存在" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin topic delete failed", err);
    return NextResponse.json({ message: "删除专题失败" }, { status: 500 });
  }
}
