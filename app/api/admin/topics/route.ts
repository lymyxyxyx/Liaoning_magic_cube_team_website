import { NextRequest, NextResponse } from "next/server";
import { readAllTopics, saveTopic, type Topic } from "@/lib/topic-store";

// Session-gated by middleware (/api/admin/*). List all topics including
// drafts (GET) and create a single topic (POST).
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const topics = await readAllTopics();
    return NextResponse.json({ topics });
  } catch (error) {
    console.error("admin topics list failed", error);
    return NextResponse.json({ message: "读取专题失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const payload = (await request.json().catch(() => null)) as Partial<Topic> | null;
  if (!payload || typeof payload !== "object") {
    return NextResponse.json({ message: "专题数据不正确" }, { status: 400 });
  }
  if (typeof payload.title !== "string" || !payload.title.trim()) {
    return NextResponse.json({ message: "标题不能为空" }, { status: 400 });
  }
  try {
    const topic = await saveTopic(payload);
    return NextResponse.json({ topic }, { status: 201 });
  } catch (err) {
    console.error("admin topic create failed", err);
    const message = err instanceof Error ? err.message : "创建专题失败";
    return NextResponse.json({ message }, { status: message.includes("slug") ? 409 : 500 });
  }
}
