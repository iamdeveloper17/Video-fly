"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/dashboard-shell";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { IMAGE_TEMPLATES } from "@/config/image-templates";
import {
  Image as ImageIcon,
  Palette,
  Download,
  AlertTriangle,
  Loader2,
  Sparkles,
  Maximize2,
  Wand2,
  Check,
  Upload,
  X,
  Layers,
} from "lucide-react";

const ASPECT_RATIOS = [
  { label: "1:1", desc: "Square", w: 24, h: 24 },
  { label: "16:9", desc: "Wide", w: 32, h: 18 },
  { label: "9:16", desc: "Story", w: 18, h: 32 },
  { label: "4:3", desc: "Classic", w: 28, h: 21 },
  { label: "3:2", desc: "Photo", w: 30, h: 20 },
];

const QUALITIES = [
  { id: "standard", label: "Standard", desc: "Fast • 4 steps" },
  { id: "high", label: "High", desc: "Detailed • 6 steps" },
  { id: "ultra", label: "Ultra", desc: "Max quality • 8 steps" },
];

const STYLES = [
  "Cinematic",
  "Photorealistic",
  "Anime",
  "3D Render",
  "Cyberpunk",
  "Watercolor",
  "Studio Portrait",
];

export default function ImageGeneratorPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [quality, setQuality] = useState("standard");
  const [style, setStyle] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  function applyTemplate(tpl: (typeof IMAGE_TEMPLATES)[0]) {
    setPrompt(tpl.prompt);
    setAspectRatio(tpl.aspectRatio);
    setQuality(tpl.quality);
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

  async function handleGenerate() {
    if (!prompt.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    setImageUrl("");

    try {
      const res = await fetch("/api/v1/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          aspectRatio,
          quality,
          style,
          referenceImage: imagePreview, // <-- ye badlo (hasReference ki jagah)
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Image generation failed");
        return;
      }
      setImageUrl(data.imageUrl);
      router.refresh();
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload() {
    if (!imageUrl) return;
    setDownloading(true);
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `videofly-${aspectRatio.replace(":", "x")}-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(imageUrl, "_blank");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <DashboardShell>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-pink-500/20 to-purple-500/20 flex items-center justify-center">
            <ImageIcon className="w-6 h-6 text-pink-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">AI Image Studio</h1>
            <p className="text-muted-foreground mt-1">
              Pick a template, upload a face/reference, and generate stunning visuals.
            </p>
          </div>
        </div>

        {/* Template Gallery */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Layers className="w-4 h-4 text-primary" />
            Preset Templates
            <span className="text-xs font-normal text-muted-foreground">
              (Click to auto-fill prompt, aspect & style)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {IMAGE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="group relative rounded-xl overflow-hidden border border-border hover:border-primary transition-all text-left bg-card"
              >
                <div className="h-24 w-full overflow-hidden bg-muted">
                  <img
                    src={tpl.preview}
                    alt={tpl.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-semibold truncate">{tpl.title}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {tpl.category} • {tpl.aspectRatio}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls */}
          <div className="lg:col-span-6 space-y-6 bg-card p-6 rounded-2xl border border-border shadow-sm">
            {/* Prompt */}
            <div>
              <label className="block text-sm font-semibold mb-2">Prompt *</label>
              <textarea
                className="w-full border border-border rounded-xl p-3.5 bg-background focus:ring-2 focus:ring-primary outline-none min-h-[110px] resize-none"
                placeholder="A futuristic city at sunset..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            {/* Reference Face / Image Upload */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Reference Face / Image (Optional)
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors min-h-[100px] bg-background"
              >
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Reference"
                      className="max-h-[90px] rounded-lg object-contain"
                    />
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
                    <span className="text-xs">
                      Upload face or reference image to guide the style
                    </span>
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

            {/* Aspect Ratio */}
            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5">
                <Maximize2 className="w-4 h-4 text-primary" />
                Aspect Ratio
              </label>
              <div className="grid grid-cols-5 gap-2">
                {ASPECT_RATIOS.map((ar) => {
                  const active = aspectRatio === ar.label;
                  return (
                    <button
                      key={ar.label}
                      type="button"
                      onClick={() => setAspectRatio(ar.label)}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${active
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-muted-foreground hover:border-primary/50"
                        }`}
                    >
                      <div className="flex items-center justify-center h-8">
                        <div
                          className={`rounded-sm border-2 ${active ? "border-primary" : "border-muted-foreground/50"
                            }`}
                          style={{ width: `${ar.w}px`, height: `${ar.h}px` }}
                        />
                      </div>
                      <span className="text-[11px] font-semibold">{ar.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quality */}
            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-primary" />
                Quality
              </label>
              <div className="grid grid-cols-3 gap-2">
                {QUALITIES.map((q) => {
                  const active = quality === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setQuality(q.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${active
                          ? "border-primary bg-primary/10"
                          : "border-border bg-background hover:border-primary/50"
                        }`}
                    >
                      <p className={`text-sm font-semibold ${active ? "text-primary" : ""}`}>
                        {q.label}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{q.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Style */}
            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5">
                <Wand2 className="w-4 h-4 text-primary" />
                Style Preset
              </label>
              <div className="flex flex-wrap gap-2">
                {STYLES.map((s) => {
                  const active = style === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStyle(active ? "" : s)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${active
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

            <Button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="w-full h-12 text-base"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate Image
                </>
              )}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              Cost: 5 credits per image
            </p>
          </div>

          {/* Output */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {errorMsg && (
              <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive">
                <p className="font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Generation Failed
                </p>
                <p className="text-sm mt-1">{errorMsg}</p>
              </div>
            )}

            {loading && (
              <div className="rounded-2xl bg-card border border-border p-4 min-h-[420px] flex flex-col items-center justify-center gap-4">
                <div className="relative w-full max-w-sm aspect-square rounded-xl overflow-hidden bg-muted">
                  <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                </div>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  Rendering with Flux AI...
                </p>
              </div>
            )}

            {imageUrl && !loading && (
              <div className="rounded-2xl bg-card border border-border overflow-hidden shadow-lg animate-in fade-in zoom-in-95 duration-300">
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold">Generated Image</h2>
                    <p className="text-xs text-muted-foreground">
                      {aspectRatio} • {quality} {style ? `• ${style}` : ""}
                    </p>
                  </div>
                  <span className="text-xs bg-success/20 text-success px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    Ready
                  </span>
                </div>
                <div className="bg-black flex items-center justify-center p-4">
                  <img
                    src={imageUrl}
                    alt={prompt}
                    className={`rounded-xl object-contain max-h-[480px] w-full ${aspectRatio === "9:16"
                        ? "max-w-[270px]"
                        : aspectRatio === "16:9"
                          ? "aspect-video"
                          : aspectRatio === "1:1"
                            ? "aspect-square max-w-[420px]"
                            : ""
                      }`}
                  />
                </div>
                <div className="p-4">
                  <Button onClick={handleDownload} disabled={downloading} className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    {downloading ? "Downloading..." : "Download Image"}
                  </Button>
                </div>
              </div>
            )}

            {!imageUrl && !loading && !errorMsg && (
              <div className="flex-1 p-12 rounded-2xl bg-muted/30 border border-dashed border-border flex flex-col items-center justify-center text-center space-y-4 min-h-[420px]">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-500/20 to-purple-500/20 flex items-center justify-center">
                  <Palette className="w-8 h-8 text-pink-400" />
                </div>
                <div>
                  <p className="font-semibold text-lg">Your canvas is ready</p>
                  <p className="text-sm text-muted-foreground max-w-xs mt-1">
                    Pick a template above or write your own prompt, then click Generate.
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