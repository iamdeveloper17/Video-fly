"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/dashboard-shell";
import { AdvancedSelect } from "@/components/ui/advanced-select";
import {
  Mic,
  Download,
  AlertTriangle,
  Loader2,
  Volume2,
  Sparkles,
  Gauge,
  Wand2,
  Languages,
  AudioLines,
} from "lucide-react";

const VOICE_OPTIONS = [
  { value: "en-US-AriaNeural", label: "Aria", desc: "English • Female • US", badge: "Natural" },
  { value: "en-US-GuyNeural", label: "Guy", desc: "English • Male • US", badge: "Deep" },
  { value: "en-GB-SoniaNeural", label: "Sonia", desc: "English • Female • UK", badge: "British" },
  { value: "hi-IN-SwaraNeural", label: "Swara", desc: "Hindi • Female • India", badge: "Hindi" },
  { value: "hi-IN-MadhurNeural", label: "Madhur", desc: "Hindi • Male • India", badge: "Hindi" },
];

const DEMO_SCRIPTS = [
  {
    label: "🚀 Promo (English)",
    text: "Welcome to VideoFly! Turn your ideas into stunning AI videos in seconds. Just type a prompt, add your dialogue, and let the magic happen.",
  },
  {
    label: "🇮🇳 Promo (Hindi)",
    text: "Namaste! VideoFly mein aapka swagat hai. Sirf ek prompt likhiye aur apne sapno ka video banaiye. Dialogue, music aur AI ka jaadu — sab ek jagah.",
  },
  {
    label: "🎬 Trailer Style",
    text: "In a world driven by imagination, one creator dares to build the future. From a single prompt comes an entire universe of stories. This is VideoFly.",
  },
];

export default function AudioGeneratorPage() {
  const [text, setText] = useState("");
  const [voice, setVoice] = useState("en-US-AriaNeural");
  const [rate, setRate] = useState(1); // 0.5 to 2.0
  const [pitch, setPitch] = useState(0); // -10 to +10
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const charCount = text.length;
  const estSeconds = Math.max(1, Math.round((charCount / 14) / rate));

  async function handleGenerate() {
    if (!text.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    setAudioUrl("");

    try {
      const rateStr = `${rate >= 1 ? "+" : ""}${Math.round((rate - 1) * 100)}%`;
      const pitchStr = `${pitch >= 0 ? "+" : ""}${pitch * 5}Hz`;

      const res = await fetch("/api/v1/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice, rate: rateStr, pitch: pitchStr }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to generate audio");
        return;
      }
      setAudioUrl(data.audioUrl);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleDownload() {
    if (!audioUrl) return;
    const a = document.createElement("a");
    a.href = audioUrl;
    a.download = `videofly-voice-${Date.now()}.mp3`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <DashboardShell>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-green-500/20 to-teal-500/20 flex items-center justify-center">
            <Mic className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">AI Voice Studio</h1>
            <p className="text-muted-foreground mt-1">
              Generate realistic multilingual voiceovers with speed & pitch controls.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Controls */}
          <div className="lg:col-span-7 space-y-6 bg-card p-6 rounded-2xl border border-border shadow-sm">
            {/* Demo Script Quick Buttons */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Quick Demo Scripts
              </label>
              <div className="flex flex-wrap gap-2">
                {DEMO_SCRIPTS.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setText(s.text)}
                    className="text-xs px-3 py-1.5 rounded-full border border-border bg-background hover:border-primary/50 hover:text-primary transition-colors"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Script Textarea */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold">Dialogue Script *</label>
                <span className="text-xs text-muted-foreground">
                  {charCount} chars • ~{estSeconds}s
                </span>
              </div>
              <textarea
                className="w-full border border-border rounded-xl p-3.5 bg-background focus:ring-2 focus:ring-primary outline-none min-h-[150px] resize-none transition-shadow"
                placeholder="Type your script here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            {/* Voice Selector */}
            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-1.5">
                <Languages className="w-4 h-4 text-primary" />
                AI Voice
              </label>
              <AdvancedSelect value={voice} onChange={setVoice} options={VOICE_OPTIONS} />
            </div>

            {/* Speed & Pitch Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Gauge className="w-4 h-4 text-primary" />
                    Speed
                  </span>
                  <span className="text-xs font-mono text-primary">{rate.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.05}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold flex items-center gap-1.5">
                    <AudioLines className="w-4 h-4 text-primary" />
                    Pitch
                  </span>
                  <span className="text-xs font-mono text-primary">
                    {pitch > 0 ? `+${pitch}` : pitch}
                  </span>
                </div>
                <input
                  type="range"
                  min={-10}
                  max={10}
                  step={1}
                  value={pitch}
                  onChange={(e) => setPitch(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={loading || !text.trim()}
              className="w-full h-12 text-base"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Synthesizing Voice...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate Voice (MP3)
                </>
              )}
            </Button>
          </div>

          {/* Right Output Panel */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {errorMsg && (
              <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive animate-in fade-in">
                <p className="font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Error
                </p>
                <p className="text-sm mt-1">{errorMsg}</p>
              </div>
            )}

            {/* Loading Skeleton */}
            {loading && (
              <div className="rounded-2xl bg-card border border-border p-6 min-h-[320px] flex flex-col items-center justify-center gap-5">
                <div className="flex items-end gap-1.5 h-12">
                  {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <div
                      key={i}
                      className="w-1.5 bg-primary/60 rounded-full animate-pulse"
                      style={{
                        height: `${20 + ((i * 13) % 30)}px`,
                        animationDelay: `${i * 0.1}s`,
                      }}
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  Synthesizing neural voice...
                </p>
              </div>
            )}

            {/* Audio Result */}
            {audioUrl && !loading && (
              <div className="rounded-2xl bg-card border border-border p-5 space-y-5 shadow-lg animate-in fade-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-primary" />
                    Generated Voiceover
                  </h2>
                  <span className="text-xs bg-success/20 text-success px-2.5 py-1 rounded-full font-medium">
                    Ready
                  </span>
                </div>

                {/* Animated Waveform Decoration */}
                <div className="flex items-center justify-center gap-1 py-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
                    <div
                      key={i}
                      className="w-1 bg-primary/40 rounded-full"
                      style={{ height: `${12 + ((i * 7) % 24)}px` }}
                    />
                  ))}
                </div>

                <audio src={audioUrl} controls className="w-full" />

                <div className="text-xs text-muted-foreground bg-muted/40 rounded-lg p-3">
                  <p>
                    <strong>Voice:</strong> {voice}
                  </p>
                  <p>
                    <strong>Speed:</strong> {rate.toFixed(2)}x • <strong>Pitch:</strong>{" "}
                    {pitch > 0 ? `+${pitch}` : pitch}
                  </p>
                </div>

                <Button onClick={handleDownload} className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Download MP3
                </Button>
              </div>
            )}

            {/* Empty State */}
            {!audioUrl && !loading && !errorMsg && (
              <div className="flex-1 p-10 rounded-2xl bg-muted/30 border border-dashed border-border flex flex-col items-center justify-center text-center space-y-4 min-h-[320px]">
                <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center">
                  <Mic className="w-8 h-8 text-green-400" />
                </div>
                <div>
                  <p className="font-semibold text-lg">Your voiceover will appear here</p>
                  <p className="text-sm text-muted-foreground max-w-xs mt-1">
                    Pick a script or write your own, choose a voice, and click Generate.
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