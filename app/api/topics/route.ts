import { NextResponse } from "next/server";
import { getPublishedTopics } from "@/lib/topic-store";

// Public: published topics only, ordered for display.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const topics = await getPublishedTopics();
    return NextResponse.json({ topics });
  } catch (error) {
    console.error("topics list failed", error);
    return NextResponse.json({ message: "读取专题失败" }, { status: 500 });
  }
}
