import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { videos } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { prompt, videoUrl, model, duration } = await req.json();
    if (!prompt || !videoUrl) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    await db.insert(videos).values({
      userId: session.user.id,
      prompt,
      videoUrl,
      model,
      duration,
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Library save error:", err);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userVideos = await db
    .select()
    .from(videos)
    .where(eq(videos.userId, session.user.id))
    .orderBy(desc(videos.createdAt));

  return NextResponse.json(userVideos);
}