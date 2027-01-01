import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { videos } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const all = await db
      .select()
      .from(videos)
      .where(eq(videos.userId, session.user.id));

    const videoCount = all.filter((i) => i.type === "video").length;
    const imageCount = all.filter((i) => i.type === "image").length;
    const audioCount = all.filter((i) => i.type === "audio").length;

    return NextResponse.json({
      videoCount,
      imageCount,
      audioCount,
      total: all.length,
    });
  } catch (err) {
    console.error("Stats error:", err);
    return NextResponse.json({ error: "Failed to load stats" }, { status: 500 });
  }
}