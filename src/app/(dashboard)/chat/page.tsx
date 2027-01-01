"use client";

import { useState, useRef, useEffect } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import {
  Send,
  Loader2,
  Bot,
  User,
  Trash2,
  Plus,
  MessageSquare,
} from "lucide-react";
import ReactMarkdown from "react-markdown";

type Msg = { role: "user" | "assistant"; content: string };
type ChatSession = { id: string; title: string; updatedAt: string };

export default function ChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm VideoFly AI Assistant. Ask me to write video prompts, image ideas, or dialogue scripts — I'll help you create faster.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Load chat sessions
  useEffect(() => {
    fetch("/api/v1/chat/sessions")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setSessions(data);
      })
      .catch(() => {});
  }, []);

  async function loadChat(chatId: string) {
    setActiveChatId(chatId);
    const res = await fetch(`/api/v1/chat/sessions/${chatId}`);
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      setMessages(data.map((m: any) => ({ role: m.role, content: m.content })));
    }
  }

  async function newChat() {
    setActiveChatId(null);
    setMessages([
      {
        role: "assistant",
        content:
          "Hi! I'm VideoFly AI Assistant. Ask me to write video prompts, image ideas, or dialogue scripts — I'll help you create faster.",
      },
    ]);
  }

  async function deleteChat(chatId: string) {
    if (!confirm("Delete this chat?")) return;
    await fetch(`/api/v1/chat/sessions/${chatId}`, { method: "DELETE" });
    setSessions((prev) => prev.filter((s) => s.id !== chatId));
    if (activeChatId === chatId) newChat();
  }

  async function sendMessage() {
    const content = input.trim();
    if (!content || loading) return;

    const newMessages: Msg[] = [...messages, { role: "user", content }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId: activeChatId,
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.error || "Something went wrong." },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
        if (data.chatId) setActiveChatId(data.chatId);
        // refresh sessions
        fetch("/api/v1/chat/sessions")
          .then((r) => r.json())
          .then((d) => {
            if (Array.isArray(d)) setSessions(d);
          });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Network error. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell>
      <div className="max-w-6xl mx-auto h-[calc(100vh-8rem)] flex gap-4">
        {/* Chat History Sidebar */}
        <aside className="w-64 bg-card border border-border rounded-2xl p-3 flex flex-col gap-3 hidden md:flex">
          <Button onClick={newChat} className="w-full">
            <Plus className="w-4 h-4 mr-1.5" />
            New Chat
          </Button>

          <div className="flex-1 overflow-y-auto space-y-1">
            {sessions.length === 0 && (
              <p className="text-xs text-muted-foreground p-2">No chats yet.</p>
            )}
            {sessions.map((s) => (
              <div
                key={s.id}
                className={`group flex items-center justify-between px-3 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                  activeChatId === s.id
                    ? "bg-primary/15 text-primary"
                    : "hover:bg-muted text-muted-foreground"
                }`}
                onClick={() => loadChat(s.id)}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{s.title}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteChat(s.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-destructive"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </aside>

        {/* Chat Main Area */}
        <div className="flex-1 flex flex-col bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-primary/15 text-primary">
                  {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
<div
  className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
    m.role === "user"
      ? "bg-primary text-primary-foreground rounded-tr-sm whitespace-pre-wrap"
      : "bg-background border border-border rounded-tl-sm"
  }`}
>
                  {m.role === "user" ? (
                    m.content
                  ) : (
                    <div className="chat-markdown max-w-none">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/15 text-primary flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-background border border-border text-sm text-muted-foreground flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  Thinking...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-border flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for a video prompt, script, or idea..."
              className="flex-1 border border-border rounded-xl px-4 py-3 bg-background text-sm focus:ring-2 focus:ring-primary outline-none"
              disabled={loading}
            />
            <Button type="submit" disabled={loading || !input.trim()} size="lg">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </form>
        </div>
      </div>
    </DashboardShell>
  );
}