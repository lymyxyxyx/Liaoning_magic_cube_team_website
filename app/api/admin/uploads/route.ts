import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

// Session-gated by middleware (/api/admin/*). Stores images under
// public/uploads/ and returns their public URL. Shared by news covers,
// topic galleries and (later) avatars.
export const dynamic = "force-dynamic";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif"
};

export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ message: "请选择图片文件" }, { status: 400 });
  }
  if (file.size === 0) return NextResponse.json({ message: "文件为空" }, { status: 400 });
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ message: "图片不能超过 8MB" }, { status: 413 });
  }

  const extension = ALLOWED_TYPES[file.type];
  if (!extension) {
    return NextResponse.json({ message: "仅支持 JPG/PNG/WebP/GIF/AVIF 图片" }, { status: 415 });
  }

  // Optional subdirectory to keep uploads organised: covers/ galleries/ avatars/.
  const folder = String(form?.get("folder") || "").trim().replace(/[^a-z0-9_-]/gi, "");
  const name = `${Date.now().toString(36)}-${randomBytes(5).toString("hex")}.${extension}`;
  const relativeDir = path.posix.join("uploads", folder);
  const absoluteDir = path.join(process.cwd(), "public", relativeDir);

  try {
    await mkdir(absoluteDir, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(absoluteDir, name), bytes, { flag: "wx" });
    return NextResponse.json({ url: `/${relativeDir}/${name}` }, { status: 201 });
  } catch (error) {
    console.error("upload failed", error);
    return NextResponse.json({ message: "上传失败，请重试" }, { status: 500 });
  }
}
