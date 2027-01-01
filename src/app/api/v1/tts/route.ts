import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { videos } from "@/lib/db/schema";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      text,
      voice = "en-US-AriaNeural",
      rate = "+0%",
      pitch = "+0Hz",
    } = await req.json();

    if (!text || typeof text !== "string" || !text.trim()) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const cleanText = text.trim();

    const tts = new MsEdgeTTS();
    await tts.setMetadata(
      voice,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    );

    // msedge-tts mein rate/pitch options ko stream mein pass kar sakte ho
    const { audioStream } = (tts as any).toStream(cleanText, {
      rate,
      pitch,
    });

    const chunks: Buffer[] = [];
    const audioBuffer = await new Promise<Buffer>((resolve, reject) => {
      audioStream.on("data", (chunk: Buffer) => chunks.push(chunk));
      audioStream.on("end", () => resolve(Buffer.concat(chunks)));
      audioStream.on("error", reject);
    });

    const base64 = audioBuffer.toString("base64");
    const audioUrl = `data:audio/mpeg;base64,${base64}`;

    await db.insert(videos).values({
      userId: session.user.id,
      prompt: cleanText.slice(0, 200),
      videoUrl: audioUrl,
      model: `${voice} (${rate})`,
      duration: 0,
      type: "audio",
    });

    return NextResponse.json({ audioUrl });
  } catch (err) {
    console.error("TTS error:", err);
    return NextResponse.json(
      { error: "Failed to generate audio" },
      { status: 500 }
    );
  }
}