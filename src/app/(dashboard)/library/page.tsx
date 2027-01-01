"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Clapperboard,
  Image as ImageIcon,
  Mic,
  FolderOpen,
  Download,
  Trash2,
  Loader2,
  Search,
  Sparkles,
  Play,
  Eye,
} from "lucide-react";

type MediaItem = {
  id: string;
  prompt: string;
  videoUrl: string;
  model: string;
  duration: number;
  type: "video" | "image" | "audio";
  createdAt: string;
};

const typeConfig = {
  video: {
    icon: Clapperboard,
    label: "Video",
    color: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  image: {
    icon: ImageIcon,
    label: "Image",
    color: "bg-pink-500/15 text-pink-400 border-pink-500/30",
  },
  audio: {
    icon: Mic,
    label: "Audio",
    color: "bg-green-500/15 text-green-400 border-green-500/30",
  },
};

export default function LibraryPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"all" | "video" | "image" | "audio">("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/api/v1/library")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setItems(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesTab = activeTab === "all" || item.type === activeTab;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.prompt.toLowerCase().includes(q) ||
        (item.model || "").toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [items, activeTab, searchQuery]);

  const counts = useMemo(
    () => ({
      all: items.length,
      video: items.filter((i) => i.type === "video").length,
      image: items.filter((i) => i.type === "image").length,
      audio: items.filter((i) => i.type === "audio").length,
    }),
    [items]
  );

  async function handleDownload(item: MediaItem) {
    setDownloadingId(item.id);
    try {
      const response = await fetch(item.videoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const ext = item.type === "video" ? "mp4" : item.type === "image" ? "jpg" : "mp3";
      a.download = `videofly-${item.type}-${item.id}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(item.videoUrl, "_blank");
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this item permanently from your library?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/v1/library/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.id !== id));
      }
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <DashboardShell>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-yellow-500/20 to-amber-500/20 flex items-center justify-center">
              <FolderOpen className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">My Library</h1>
              <p className="text-muted-foreground mt-1">
                Manage all your generated videos, images, and voiceovers.
              </p>
            </div>
          </div>

          <Link href="/generate" className={buttonVariants({ size: "lg" })}>
            <Sparkles className="w-4 h-4 mr-2" />
            Create New
          </Link>
        </div>

        {/* Search + Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-card border border-border w-fit">
            {(
              [
                { id: "all", label: "All", count: counts.all },
                { id: "video", label: "Videos", count: counts.video },
                { id: "image", label: "Images", count: counts.image },
                { id: "audio", label: "Audio", count: counts.audio },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search prompt or model..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-border bg-card text-sm focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl bg-card border border-border overflow-hidden animate-pulse">
                <div className="aspect-video bg-muted" />
                <div className="p-4 space-y-2">
                  <div className="h-3 w-16 bg-muted rounded" />
                  <div className="h-4 w-3/4 bg-muted rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-16 rounded-2xl bg-card border border-dashed border-border text-center flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
              <FolderOpen className="w-8 h-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-lg">
                {items.length === 0 ? "Your library is empty" : "No matching items found"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {items.length === 0
                  ? "Generate your first AI video, image, or voiceover to see it here."
                  : "Try changing filter tab or search query."}
              </p>
            </div>
            {items.length === 0 && (
              <Link href="/generate" className={buttonVariants({ size: "lg" })}>
                <Sparkles className="w-4 h-4 mr-2" />
                Create First Asset
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
              const cfg = typeConfig[item.type] || typeConfig.video;
              const Icon = cfg.icon;
              const isDownloading = downloadingId === item.id;
              const isDeleting = deletingId === item.id;

              return (
                <div
                  key={item.id}
                  className="group rounded-2xl bg-card border border-border overflow-hidden flex flex-col hover:border-primary/60 transition-all hover:shadow-lg hover:shadow-primary/5"
                >
                  {/* Media Preview with Hover Overlay */}
                  <div className="relative bg-black aspect-video flex items-center justify-center overflow-hidden">
                    {item.type === "video" && (
                      <video
                        src={item.videoUrl}
                        controls
                        className="w-full h-full object-contain"
                      />
                    )}
                    {item.type === "image" && (
                      <>
                        <img
                          src={item.videoUrl}
                          alt={item.prompt}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 pointer-events-none">
                          <span className="p-2.5 rounded-full bg-white/15 backdrop-blur text-white">
                            <Eye className="w-4 h-4" />
                          </span>
                        </div>
                      </>
                    )}
                    {item.type === "audio" && (
                      <div className="p-5 w-full space-y-3">
                        <div className="flex items-center justify-center gap-1.5 h-10">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
                            <div
                              key={i}
                              className="w-1 bg-green-400/50 rounded-full"
                              style={{ height: `${10 + ((i * 9) % 24)}px` }}
                            />
                          ))}
                        </div>
                        <audio src={item.videoUrl} controls className="w-full" />
                      </div>
                    )}

                    {/* Type Badge top-left */}
                    <span
                      className={`absolute top-3 left-3 inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full font-semibold border backdrop-blur-md ${cfg.color}`}
                    >
                      <Icon className="w-3 h-3" />
                      {cfg.label}
                    </span>
                  </div>

                  {/* Meta Info */}
                  <div className="p-4 space-y-1.5 flex-1">
                    <p className="text-sm font-medium line-clamp-2 leading-snug">
                      {item.prompt}
                    </p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {item.model}
                    </p>
                  </div>

{/* Footer Actions */}
<div className="p-3 pt-0 flex items-center gap-2">
  <button
    onClick={() => handleDownload(item)}
    disabled={isDownloading}
    className="group/btn relative flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary via-blue-500 to-purple-500 hover:from-primary hover:to-purple-400 shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-60 disabled:pointer-events-none overflow-hidden"
  >
    {/* Subtle shine effect */}
    <span className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />

    {isDownloading ? (
      <Loader2 className="w-4 h-4 animate-spin" />
    ) : (
      <Download className="w-4 h-4 transition-transform group-hover/btn:-translate-y-0.5" />
    )}
    <span>{isDownloading ? "Downloading..." : "Download"}</span>
  </button>

  <button
    onClick={() => handleDelete(item.id)}
    disabled={isDeleting}
    title="Delete"
    className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-destructive/30 bg-destructive/5 text-destructive hover:bg-destructive hover:text-white hover:border-destructive transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50"
  >
    {isDeleting ? (
      <Loader2 className="w-4 h-4 animate-spin" />
    ) : (
      <Trash2 className="w-4 h-4" />
    )}
  </button>
</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}