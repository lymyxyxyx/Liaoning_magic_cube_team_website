import { NextRequest, NextResponse } from "next/server";
import { deleteNewsItem, updateNewsItem } from "@/lib/news-store";
import { validateNewsPayload } from "@/lib/news-validation";
import type { NewsItem } from "@/lib/news-types";

// Session-gated by middleware (/api/admin/*). Single-item update/delete.
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const payload = (await request.json().catch(() => null)) as Partial<NewsItem> | null;
  const error = validateNewsPayload(payload);
  if (error) return NextResponse.json({ message: error }, { status: 400 });

  try {
    const item = await updateNewsItem(id, payload as Partial<NewsItem>);
    if (!item) return NextResponse.json({ message: "新闻不存在" }, { status: 404 });
    return NextResponse.json({ item });
  } catch (err) {
    console.error("admin news update failed", err);
    const message = err instanceof Error ? err.message : "保存新闻失败";
    return NextResponse.json({ message }, { status: message.includes("slug") ? 409 : 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  try {
    const removed = await deleteNewsItem(id);
    if (!removed) return NextResponse.json({ message: "新闻不存在" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin news delete failed", err);
    return NextResponse.json({ message: "删除新闻失败" }, { status: 500 });
  }
}
