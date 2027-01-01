"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import {
  Clapperboard,
  Sparkles,
  Upload,
  X,
  Download,
  Copy,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Play,
  Film,
  Maximize2,
  Wand2,
  Mic,
  Clock,
  Layers,
} from "lucide-react";
import { AdvancedSelect } from "@/components/ui/advanced-select";
import { VIDEO_TEMPLATES } from "@/config/video-templates";

const ASPECT_RATIOS = [
  { label: "16:9", desc: "Cinematic", w: 32, h: 18 },
  { label: "9:16", desc: "Reels/Shorts", w: 18, h: 32 },
  { label: "1:1", desc: "Square", w: 24, h: 24 },
];

const STYLES = [
  "Cinematic",
  "Realistic",
  "Anime",
  "Cyberpunk",
  "Drone Shot",
  "Slow Motion",
  "3D Render",
];

const MODELS = [
  { id: "ltx-2.5", label: "LTX 2.5", desc: "High Quality" },
  { id: "seedance-1.0", label: "Seedance 1.0", desc: "Fast" },
  { id: "kling-3.0", label: "Kling 3.0", desc: "Cinematic" },
];

export default function GeneratePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [prompt, setPrompt] = useState("");
  const [dialogue, setDialogue] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [musicFile, setMusicFile] = useState<string | null>(null);
  const [duration, setDuration] = useState<4 | 8 | 12>(4);
  const [model, setModel] = useState("ltx-2.5");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [style, setStyle] = useState("");
  const [showDialogue, setShowDialogue] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [pollingStatus, setPollingStatus] = useState<string>("");
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [jobId, setJobId] = useState<string>("");
  const [downloading, setDownloading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/sign-in");
  }, [status, router]);

  useEffect(() => {
    return () => stopPolling();
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!session) return null;

  function applyTemplate(tpl: (typeof VIDEO_TEMPLATES)[0]) {
    setPrompt(tpl.prompt);
    setAspectRatio(tpl.aspectRatio);
    setDuration(tpl.duration);
    setModel(tpl.model);
    setStyle(tpl.style);
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  }

  function stopPolling() {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }

  async function handleGenerate(useMock = false) {
    if (!prompt.trim()) return;
    stopPolling();
    setLoading(true);
    setErrorMsg(null);
    setErrorCode(null);
    setVideoUrl("");
    setPollingStatus("");
    setJobId("");

    try {
      const res = await fetch("/api/v1/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          dialogue,
          imageUrl: imagePreview,
          music: musicFile,
          duration,
          model,
          aspectRatio,
          style,
          mock: useMock,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to start generation.");
        setErrorCode(data.code || null);
        return;
      }

      if (data.jobId) {
        setJobId(data.jobId);
        startPolling(data.jobId);
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function startPolling(id: string) {
    setPollingStatus("processing");
    pollIntervalRef.current = setInterval(async () => {
      try {
        const statusRes = await fetch(`/api/v1/video/${id}`);
        const statusData = await statusRes.json();

        if (statusData.status === "completed" && statusData.videoUrl) {
          setVideoUrl(statusData.videoUrl);
          setPollingStatus("completed");
          stopPolling();

          // Mock ho ya real, Library mein save karo
          await fetch("/api/v1/library", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              prompt: `${prompt.trim()} (${aspectRatio}${style ? `, ${style}` : ""})`,
              videoUrl: statusData.videoUrl,
              model: `${model} • ${aspectRatio}`,
              duration,
            }),
          });
          router.refresh();
        } else if (statusData.status === "failed") {
          setPollingStatus("failed");
          setErrorMsg("Video generation failed on the server. Please try again.");
          stopPolling();
        }
      } catch (pollError) {
        console.error("Polling error:", pollError);
      }
    }, 3000);
  }

  async function handleDownload() {
    if (!videoUrl) return;
    setDownloading(true);
    try {
      const response = await fetch(videoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `videofly-${jobId || Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(videoUrl, "_blank");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <DashboardShell>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-500/20 to-purple-500/20 flex items-center justify-center">
            <Clapperboard className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">AI Video Studio</h1>
            <p className="text-muted-foreground mt-1">
              Turn your prompt, image, dialogue, and music into a cinematic video.
            </p>
          </div>
        </div>

        {/* Preset Video Templates */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Layers className="w-4 h-4 text-primary" />
            Preset Video Templates
            <span className="text-xs font-normal text-muted-foreground">
              (Click to auto-fill prompt, aspect, duration & style)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {VIDEO_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="group relative rounded-xl overflow-hidden border border-border hover:border-primary transition-all text-left bg-card"
              >
                <div className="h-20 w-full overflow-hidden bg-muted">
                  <img
                    src={tpl.preview}
                    alt={tpl.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2">
                  <p className="text-[11px] font-semibold truncate">{tpl.title}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {tpl.duration}s • {tpl.aspectRatio}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Panel */}
          <div className="lg:col-span-6 space-y-6 bg-card p-6 rounded-2xl border border-border shadow-sm">
            {/* Prompt */}
            <div>
              <label className="block text-sm font-semibold mb-2">Video Prompt *</label>
              <textarea
                className="w-full border border-border rounded-xl p-3.5 bg-background focus:ring-2 focus:ring-primary outline-none min-h-[110px] resize-none transition-shadow"
                placeholder="Describe your video scene in detail..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            {/* Aspect Ratio */}
            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5">
                <Maximize2 className="w-4 h-4 text-primary" />
                Aspect Ratio
              </label>
              <div className="grid grid-cols-3 gap-2">
                {ASPECT_RATIOS.map((ar) => {
                  const active = aspectRatio === ar.label;
                  return (
                    <button
                      key={ar.label}
                      type="button"
                      onClick={() => setAspectRatio(ar.label)}
                      className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                        active
                          ? "border-primary bg-primary/10 text-primary scale-[1.02] shadow-sm"
                          : "border-border bg-background text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-center justify-center h-8">
                        <div
                          className={`rounded-sm border-2 ${
                            active ? "border-primary" : "border-muted-foreground/50"
                          }`}
                          style={{ width: `${ar.w}px`, height: `${ar.h}px` }}
                        />
                      </div>
                      <span className="text-xs font-semibold">{ar.label}</span>
                      <span className="text-[10px] opacity-70">{ar.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duration + Model */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary" />
                  Duration
                </label>
                <AdvancedSelect
                  value={String(duration)}
                  onChange={(val) => setDuration(Number(val) as 4 | 8 | 12)}
                  options={[
                    { value: "4", label: "4 Seconds", desc: "Quick clip • Fastest render", badge: "Fast" },
                    { value: "8", label: "8 Seconds", desc: "Standard length • Balanced", badge: "Popular" },
                    { value: "12", label: "12 Seconds", desc: "Extended scene • Higher detail", badge: "Pro" },
                  ]}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-primary" />
                  AI Model
                </label>
                <AdvancedSelect
                  value={model}
                  onChange={setModel}
                  options={[
                    { value: "ltx-2.5", label: "LTX 2.5", desc: "High Quality Video", badge: "Best" },
                    { value: "seedance-1.0", label: "Seedance 1.0", desc: "Fastest Rendering", badge: "Fast" },
                    { value: "kling-3.0", label: "Kling 3.0", desc: "Cinematic Motion", badge: "Pro" },
                  ]}
                />
              </div>
            </div>

            {/* Style Presets */}
            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5">
                <Wand2 className="w-4 h-4 text-primary" />
                Visual Style
              </label>
              <div className="flex flex-wrap gap-2">
                {STYLES.map((s) => {
                  const active = style === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStyle(active ? "" : s)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        active
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reference Image */}
            <div>
              <label className="block text-sm font-semibold mb-2">Reference Image (Optional)</label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors min-h-[110px] bg-background"
              >
                {imagePreview ? (
                  <div className="relative">
                    <img src={imagePreview} alt="Preview" className="max-h-[90px] rounded-lg object-contain" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setImagePreview(null);
                      }}
                      className="absolute -top-2 -right-2 bg-destructive text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                    <Upload className="w-5 h-5" />
                    <span className="text-xs">Click to upload image</span>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </div>

            {/* Optional Dialogue Toggle */}
            <div>
              <button
                type="button"
                onClick={() => setShowDialogue(!showDialogue)}
                className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
              >
                <Mic className="w-4 h-4 text-primary" />
                {showDialogue ? "Hide Dialogue Options" : "Add Dialogue / Voiceover (Optional)"}
              </button>

              {showDialogue && (
                <div className="mt-3 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                  <textarea
                    className="w-full border border-border rounded-xl p-3 bg-background focus:ring-2 focus:ring-primary outline-none min-h-[80px]"
                    placeholder="e.g. A cat says: Hello world!"
                    value={dialogue}
                    onChange={(e) => setDialogue(e.target.value)}
                  />
                  <input
                    type="text"
                    className="w-full border border-border rounded-xl p-3 bg-background text-sm"
                    placeholder="Background music URL (optional)"
                    value={musicFile || ""}
                    onChange={(e) => setMusicFile(e.target.value)}
                  />
                </div>
              )}
            </div>

            {/* Generate Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Button
                onClick={() => handleGenerate(false)}
                disabled={loading || !prompt.trim()}
                className="flex-1 h-12 text-base"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Starting...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate Video
                  </>
                )}
              </Button>
              <Button
                onClick={() => handleGenerate(true)}
                variant="outline"
                size="lg"
                disabled={loading}
                className="h-12"
              >
                Sample Demo
              </Button>
            </div>
          </div>

          {/* Output Panel */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {errorMsg && (
              <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive space-y-1 animate-in fade-in">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="w-5 h-5" />
                  <span>Generation Failed</span>
                </div>
                <p className="text-sm opacity-90">{errorMsg}</p>
                {errorCode === "INSUFFICIENT_CREDITS" && (
                  <p className="text-xs opacity-75 pt-1">
                    Tip: Use a lower duration or switch to a cheaper model.
                  </p>
                )}
              </div>
            )}

            {/* Shimmer Skeleton Loading */}
            {(loading || pollingStatus === "processing") && (
              <div className="rounded-2xl bg-card border border-border p-4 min-h-[420px] flex flex-col items-center justify-center gap-4">
                <div className="relative w-full max-w-md aspect-video rounded-xl overflow-hidden bg-muted">
                  <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                </div>
                <div className="text-center space-y-1">
                  <p className="font-semibold flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    Rendering your video...
                  </p>
                  <p className="text-xs text-muted-foreground">
                    This usually takes 30-90 seconds.
                  </p>
                </div>
              </div>
            )}

            {/* Video Result */}
            {videoUrl && !pollingStatus.includes("processing") && (
              <div className="rounded-2xl bg-card border border-border overflow-hidden shadow-lg animate-in fade-in zoom-in-95 duration-300">
                <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
                  <div>
                    <h2 className="font-semibold">Your Video is Ready</h2>
                    <p className="text-xs text-muted-foreground">
                      {aspectRatio} • {model} {style ? `• ${style}` : ""}
                    </p>
                  </div>
                  <span className="text-xs bg-success/20 text-success px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Completed
                  </span>
                </div>

                <div className="bg-black flex items-center justify-center p-4">
                  <video
                    src={videoUrl}
                    controls
                    autoPlay
                    loop
                    className={`rounded-xl object-contain ${
                      aspectRatio === "9:16"
                        ? "max-h-[460px] max-w-[260px]"
                        : aspectRatio === "1:1"
                        ? "max-h-[420px] aspect-square max-w-[420px]"
                        : "w-full aspect-video"
                    }`}
                  />
                </div>

                <div className="p-4 bg-card flex gap-3">
                  <Button onClick={handleDownload} disabled={downloading} className="flex-1">
                    <Download className="w-4 h-4 mr-2" />
                    {downloading ? "Downloading..." : "Download Video"}
                  </Button>
                  <Button variant="outline" onClick={() => navigator.clipboard.writeText(videoUrl)}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!videoUrl && !loading && pollingStatus !== "processing" && !errorMsg && (
              <div className="flex-1 p-12 rounded-2xl bg-muted/30 border border-dashed border-border flex flex-col items-center justify-center text-center space-y-4 min-h-[420px]">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Play className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-lg">Your video canvas is ready</p>
                  <p className="text-sm text-muted-foreground max-w-xs mt-1">
                    Set your aspect ratio, style, and prompt, then click Generate.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}