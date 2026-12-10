import { NextRequest, NextResponse } from "next/server";
import { createNewsItem, readNews } from "@/lib/news-store";
import { validateNewsPayload } from "@/lib/news-validation";
import type { NewsItem } from "@/lib/news-types";

// Session-gated by middleware (/api/admin/*). Returns all items including
// drafts (GET) and creates a single item (POST).
export const dynamic = "force-dynamic";

type CreatePayload = Partial<NewsItem>;

export async function GET() {
  try {
    const news = await readNews();
    return NextResponse.json({ news });
  } catch (error) {
    console.error("admin news list failed", error);
    return NextResponse.json({ message: "读取新闻失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const payload = (await request.json().catch(() => null)) as CreatePayload | null;
  const error = validateNewsPayload({ ...payload, title: payload?.title ?? "" });
  if (error) return NextResponse.json({ message: error }, { status: 400 });

  try {
    const item = await createNewsItem(payload as CreatePayload);
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error("admin news create failed", err);
    return NextResponse.json({ message: err instanceof Error ? err.message : "创建新闻失败" }, { status: 500 });
  }
}
