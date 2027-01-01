import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users, videos } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

const QUALITY_STEPS: Record<string, number> = {
  standard: 15,
  high: 25,
  ultra: 35,
};

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      prompt,
      aspectRatio = "1:1",
      quality = "standard",
      style = "",
      referenceImage, // base64 data URL
    } = await req.json();

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const COST = 5;
    const userArr = await db
      .select({ credits: users.credits })
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);

    const userCredits = userArr[0]?.credits ?? 0;
    if (userCredits < COST) {
      return NextResponse.json(
        { error: "Not enough credits", code: "INSUFFICIENT_CREDITS" },
        { status: 402 }
      );
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;
    if (!accountId || !apiToken) {
      return NextResponse.json({ error: "Cloudflare credentials missing" }, { status: 500 });
    }

    const stylePrefix = style ? `${style} style, ` : "";
    const cleanPrompt = `${stylePrefix}${prompt.trim()}`.slice(0, 2048);
    const steps = QUALITY_STEPS[quality] ?? 15;

    // Agar reference image hai toh FLUX.2 use karo (multi-reference support)
    if (referenceImage) {
      // base64 data URL ko Blob mein convert karo
      const base64Data = referenceImage.split(",")[1];
      const binaryData = Buffer.from(base64Data, "base64");
      const blob = new Blob([binaryData], { type: "image/jpeg" });

      const form = new FormData();
      form.append("prompt", cleanPrompt);
      form.append("input_image_0", blob, "reference.jpg");
      form.append("steps", String(steps));
      form.append("width", "1024");
      form.append("height", "1024");

      const cfRes = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-2-dev`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiToken}`,
          },
          body: form,
        }
      );

      const rawText = await cfRes.text();
      if (!cfRes.ok) {
        console.error("FLUX.2 error:", rawText);
        return NextResponse.json({ error: "Reference image generation failed" }, { status: 500 });
      }

      const data = JSON.parse(rawText);
      const base64Image = data?.result?.image ?? data?.image;

      if (!base64Image) {
        return NextResponse.json({ error: "No image returned" }, { status: 500 });
      }

      const imageUrl = `data:image/jpeg;base64,${base64Image}`;

      await db
        .update(users)
        .set({ credits: sql`${users.credits} - ${COST}` })
        .where(eq(users.id, session.user.id));

      await db.insert(videos).values({
        userId: session.user.id,
        prompt: `${prompt.trim()} (with reference)`,
        videoUrl: imageUrl,
        model: `flux-2-dev • ${quality}`,
        duration: 0,
        type: "image",
      });

      return NextResponse.json({ imageUrl, creditsDeducted: COST });
    }

    // Reference image nahi hai toh purana flux-1-schnell use karo
    const cfRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: cleanPrompt, steps: 4 }),
      }
    );

    const rawText = await cfRes.text();
    if (!cfRes.ok) {
      console.error("Cloudflare AI HTTP error:", rawText);
      return NextResponse.json({ error: `Cloudflare API error (${cfRes.status})` }, { status: 500 });
    }

    const data = JSON.parse(rawText);
    const base64Image = data?.result?.image ?? data?.image;

    if (!base64Image) {
      return NextResponse.json({ error: "No image returned from AI" }, { status: 500 });
    }

    const imageUrl = `data:image/jpeg;base64,${base64Image}`;

    await db
      .update(users)
      .set({ credits: sql`${users.credits} - ${COST}` })
      .where(eq(users.id, session.user.id));

    await db.insert(videos).values({
      userId: session.user.id,
      prompt: `${prompt.trim()} (${aspectRatio}, ${quality})`,
      videoUrl: imageUrl,
      model: `flux-1-schnell • ${aspectRatio} • ${quality}`,
      duration: 0,
      type: "image",
    });

    return NextResponse.json({ imageUrl, creditsDeducted: COST });
  } catch (err) {
    console.error("Image generation error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}