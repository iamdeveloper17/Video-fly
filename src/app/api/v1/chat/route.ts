import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { chats, chatMessages } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { messages, chatId } = await req.json();
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Messages required" }, { status: 400 });
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    const systemPrompt = `You are VideoFly AI Assistant. Follow these rules strictly:
1. Answer ONLY what the user asks. Do NOT add extra sections, video prompt ideas, or closing offers unless the user explicitly asks for them.
2. Keep answers short and direct. No long templates or filler text.
3. If the user asks for a demo email, give just a short simple email — not a full campaign plan.
4. Only suggest video/image/audio prompts when the user asks for "prompt", "idea", or "script".
5. Do not repeat the question or add "Let me know if you need..." lines.`;

    const cfMessages = [
      { role: "system", content: systemPrompt },
      ...messages.map((m: { role: string; content: string }) => ({
        role: m.role,
        content: m.content,
      })),
    ];

    // 1. Chat session ensure karo (naya banao ya existing use karo)
    let activeChatId = chatId as string | undefined;
    if (!activeChatId) {
      const firstUserMsg = messages.find((m: any) => m.role === "user");
      const title = firstUserMsg?.content?.slice(0, 40) || "New Chat";
      const inserted = await db
        .insert(chats)
        .values({
          userId: session.user.id,
          title,
        })
        .returning();
      activeChatId = inserted[0].id;
    }

    // 2. Latest user message DB mein save karo
    const lastUserMsg = [...messages].reverse().find((m: any) => m.role === "user");
    if (lastUserMsg) {
      await db.insert(chatMessages).values({
        chatId: activeChatId,
        role: "user",
        content: lastUserMsg.content,
      });
    }

    // Helper: reply save karke return karo
    async function saveAndReturn(reply: string) {
      await db.insert(chatMessages).values({
        chatId: activeChatId!,
        role: "assistant",
        content: reply,
      });
      await db
        .update(chats)
        .set({ updatedAt: new Date() })
        .where(eq(chats.id, activeChatId!));
      return NextResponse.json({ reply, chatId: activeChatId });
    }

    // 3. Cloudflare Workers AI (Active Free Model)
    if (accountId && apiToken) {
      try {
        const cfRes = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/mistralai/mistral-small-3.1-24b-instruct`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ messages: cfMessages, max_tokens: 512 }),
          }
        );

        const rawText = await cfRes.text();
        if (cfRes.ok) {
          const data = JSON.parse(rawText);
          const reply = data?.result?.response;
          if (reply) return saveAndReturn(reply);
        } else {
          console.error("Cloudflare Chat error:", rawText);
        }
      } catch (cfErr) {
        console.error("Cloudflare Chat exception:", cfErr);
      }
    }

    // 4. Fallback: Pollinations AI (OpenAI-compatible endpoint)
    try {
      const pollRes = await fetch("https://text.pollinations.ai/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "openai",
          messages: cfMessages,
        }),
      });

      if (pollRes.ok) {
        const data = await pollRes.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) return saveAndReturn(reply);
      }
    } catch (pollErr) {
      console.error("Pollinations fallback error:", pollErr);
    }

    return NextResponse.json(
      { error: "AI chat is temporarily unavailable. Please try again." },
      { status: 503 }
    );
  } catch (err) {
    console.error("Chat error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}