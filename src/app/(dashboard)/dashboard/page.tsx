"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { DashboardShell } from "@/components/dashboard-shell";
import {
  Clapperboard,
  Image as ImageIcon,
  Mic,
  FolderOpen,
  Zap,
  Crown,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Plus,
  Play,
  Wand2,
} from "lucide-react";

type Stats = {
  videoCount: number;
  imageCount: number;
  audioCount: number;
  total: number;
};

export default function DashboardOverviewPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<Stats>({
    videoCount: 0,
    imageCount: 0,
    audioCount: 0,
    total: 0,
  });

  const userCredits = (session?.user as any)?.credits ?? 350;
  const creditPercent = Math.min(100, Math.round((userCredits / 1000) * 100));

  useEffect(() => {
    fetch("/api/v1/stats")
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.total === "number") setStats(data);
      })
      .catch(() => {});
  }, []);

  const quickActions = [
    {
      title: "AI Video Generator",
      desc: "Cinematic clips with dialogue & music",
      href: "/generate",
      icon: Clapperboard,
      gradient: "from-blue-500/20 via-indigo-500/10 to-transparent",
      iconBg: "bg-blue-500/20 text-blue-400",
      accent: "text-blue-400",
    },
    {
      title: "AI Image Generator",
      desc: "High-res artwork with Flux AI",
      href: "/image-generator",
      icon: ImageIcon,
      gradient: "from-pink-500/20 via-purple-500/10 to-transparent",
      iconBg: "bg-pink-500/20 text-pink-400",
      accent: "text-pink-400",
    },
    {
      title: "Voice & Dialogue",
      desc: "Multilingual MP3 voiceovers",
      href: "/audio-generator",
      icon: Mic,
      gradient: "from-green-500/20 via-emerald-500/10 to-transparent",
      iconBg: "bg-green-500/20 text-green-400",
      accent: "text-green-400",
    },
    {
      title: "My Library",
      desc: "All generated media in one place",
      href: "/library",
      icon: FolderOpen,
      gradient: "from-amber-500/20 via-yellow-500/10 to-transparent",
      iconBg: "bg-amber-500/20 text-amber-400",
      accent: "text-amber-400",
    },
  ];

  return (
    <DashboardShell>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 md:p-8">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/15 via-purple-500/10 to-transparent pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                AI Creative Studio
              </div>
              <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
                Welcome back, {session?.user?.name || "Creator"} 👋
              </h1>
              <p className="text-muted-foreground mt-2 max-w-xl text-sm md:text-base">
                Create cinematic AI videos, high-res images, and realistic voiceovers — all from a single prompt.
              </p>

              <div className="flex flex-wrap gap-3 mt-6">
                <Link
                  href="/generate"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary to-purple-500 hover:opacity-95 shadow-lg shadow-primary/25 transition-all"
                >
                  <Clapperboard className="w-4 h-4" />
                  Create New Video
                </Link>
                <Link
                  href="/image-generator"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-border bg-background/80 hover:bg-muted transition-colors"
                >
                  <ImageIcon className="w-4 h-4" />
                  Generate Image
                </Link>
              </div>
            </div>

            {/* Mini visual accent */}
            <div className="hidden lg:flex items-center justify-center w-36 h-36 rounded-2xl bg-gradient-to-tr from-primary/20 to-purple-500/20 border border-primary/20">
              <Wand2 className="w-12 h-12 text-primary" />
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-card border border-border hover:border-blue-500/40 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Videos Generated</span>
              <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
                <Clapperboard className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-bold mt-3">{stats.videoCount}</p>
            <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-green-400" />
              Total renders
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-card border border-border hover:border-pink-500/40 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Images Generated</span>
              <div className="w-9 h-9 rounded-xl bg-pink-500/15 text-pink-400 flex items-center justify-center">
                <ImageIcon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-bold mt-3">{stats.imageCount}</p>
            <p className="text-[11px] text-muted-foreground mt-1">Flux AI artwork</p>
          </div>

          <div className="p-5 rounded-2xl bg-card border border-border hover:border-green-500/40 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Voiceovers</span>
              <div className="w-9 h-9 rounded-xl bg-green-500/15 text-green-400 flex items-center justify-center">
                <Mic className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-bold mt-3">{stats.audioCount}</p>
            <p className="text-[11px] text-muted-foreground mt-1">MP3 dialogues</p>
          </div>

          {/* Credits Card with Progress */}
          <div className="p-5 rounded-2xl bg-card border border-border hover:border-primary/40 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Available Credits</span>
              <div className="w-9 h-9 rounded-xl bg-yellow-500/15 text-yellow-400 flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-bold mt-3 text-primary">{userCredits}</p>
            <div className="w-full h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-purple-500 rounded-full transition-all"
                style={{ width: `${creditPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quick Action Studio Cards */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Start Creating</h2>
            <Link
              href="/library"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              View Library <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group relative overflow-hidden p-5 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5"
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${action.gradient} opacity-0 group-hover:opacity-100 transition-opacity`}
                  />
                  <div className="relative z-10 space-y-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${action.iconBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">
                        {action.title}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {action.desc}
                      </p>
                    </div>
                    <div className={`flex items-center text-xs font-medium ${action.accent}`}>
                      Open studio{" "}
                      <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}