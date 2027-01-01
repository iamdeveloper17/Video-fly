import { NextRequest, NextResponse } from "next/server";
import { getVideoProvider } from "@/lib/ai/providers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

const ASPECT_HINT: Record<string, string> = {
  "16:9": "wide cinematic 16:9 landscape frame",
  "9:16": "vertical 9:16 portrait frame for reels",
  "1:1": "square 1:1 centered composition",
};

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Please sign in to generate videos." }, { status: 401 });
    }

    const body = await req.json();
    const {
      prompt,
      dialogue,
      imageUrl,
      music,
      duration,
      model,
      aspectRatio = "16:9",
      style = "",
      mock,
    } = body;

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json({ error: "Please enter a video prompt." }, { status: 400 });
    }

    if (![4, 8, 12].includes(duration)) {
      return NextResponse.json({ error: "Duration must be 4, 8, or 12 seconds." }, { status: 400 });
    }

    const COST = 10;
    const userArr = await db
      .select({ credits: users.credits })
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);

    const userCredits = userArr[0]?.credits ?? 0;
    if (userCredits < COST) {
      return NextResponse.json(
        {
          error: `Not enough credits. You need ${COST} credits but have ${userCredits}.`,
          code: "INSUFFICIENT_CREDITS",
        },
        { status: 402 }
      );
    }

    if (mock) {
      return NextResponse.json({
        jobId: "mock-" + Date.now(),
        status: "processing",
        videoUrl: "",
      });
    }

    // Deduct credits on valid trigger
    await db
      .update(users)
      .set({ credits: sql`${users.credits} - ${COST}` })
      .where(eq(users.id, session.user.id));

    // Prompt mein style + aspect hint add karo
    const stylePrefix = style ? `${style} style, ` : "";
    const aspectHint = ASPECT_HINT[aspectRatio] || "";
    const enhancedPrompt = `${stylePrefix}${prompt.trim()}, ${aspectHint}`.slice(0, 2048);

    try {
      const provider = getVideoProvider();
      const result = await provider.generateVideo({
        prompt: enhancedPrompt,
        imageUrl,
        duration,
        model,
      });

      return NextResponse.json({
        jobId: result.jobId,
        status: result.status,
        videoUrl: result.videoUrl,
        received: {
          prompt: enhancedPrompt,
          dialogue,
          hasImage: !!imageUrl,
          music,
          duration,
          model,
          aspectRatio,
          style,
        },
        creditsDeducted: COST,
      });
    } catch (providerError) {
      console.error("Provider error, using fallback mock video:", providerError);
      return NextResponse.json({
        jobId: "mock-" + Date.now(),
        status: "processing",
        videoUrl: "",
        fallback: true,
        creditsDeducted: COST,
      });
    }
  } catch (error) {
    console.error("Video generation error:", error);
    return NextResponse.json(
      { error: "Something went wrong while generating the video. Please try again." },
      { status: 500 }
    );
  }
}