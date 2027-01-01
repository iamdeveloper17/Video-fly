import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { buttonVariants } from "@/components/ui/button";
import {
  Clapperboard,
  Image as ImageIcon,
  Mic,
  FolderOpen,
  Sparkles,
  ArrowRight,
  Wand2,
  Download,
  Play,
  CheckCircle2,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Clapperboard,
    title: "AI Video Generator",
    desc: "Turn text prompts or images into cinematic AI videos with dialogue and music.",
    color: "from-blue-500/20 to-indigo-500/10 text-blue-400 border-blue-500/30",
  },
  {
    icon: ImageIcon,
    title: "AI Image Generator",
    desc: "Generate stunning high-resolution visuals with Cloudflare Flux AI.",
    color: "from-pink-500/20 to-purple-500/10 text-pink-400 border-pink-500/30",
  },
  {
    icon: Mic,
    title: "Dialogue & Voice",
    desc: "Realistic multilingual voiceovers in MP3 with speed and pitch control.",
    color: "from-green-500/20 to-emerald-500/10 text-green-400 border-green-500/30",
  },
  {
    icon: FolderOpen,
    title: "Personal Library",
    desc: "All your generated videos, images, and audio saved in one unified workspace.",
    color: "from-amber-500/20 to-yellow-500/10 text-amber-400 border-amber-500/30",
  },
];

const steps = [
  {
    step: "01",
    title: "Write a Prompt",
    desc: "Describe your scene, upload a reference image, or pick a style preset.",
    icon: Wand2,
  },
  {
    step: "02",
    title: "AI Does the Magic",
    desc: "Our AI renders cinematic videos, 4K-ready images, and natural voices in seconds.",
    icon: Sparkles,
  },
  {
    step: "03",
    title: "Download & Share",
    desc: "Save to your personal library and download in MP4, JPG, or MP3 format.",
    icon: Download,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
      <Navbar />

      {/* Hero Section with Glow */}
      <section className="relative flex-1 flex flex-col items-center justify-center text-center px-6 py-24 overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <span className="text-xs sm:text-sm font-medium text-primary bg-primary/10 border border-primary/20 px-3.5 py-1.5 rounded-full mb-6 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Creative Studio
          </span>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 max-w-4xl leading-tight">
            Turn Prompts & Images into{" "}
            <span className="bg-gradient-to-r from-primary via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Stunning Videos
            </span>
          </h1>

          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mb-10">
            Add dialogue, background music, and let AI do the magic. Create cinematic videos, high-res images, and voiceovers without editing skills.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary to-purple-500 hover:opacity-95 shadow-lg shadow-primary/25 hover:scale-[1.02] transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Start Creating Free
            </Link>

            <Link
              href="/sign-in"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold border border-border bg-card/60 hover:bg-muted transition-colors"
            >
              <Play className="w-4 h-4 text-primary" />
              Watch Demo
            </Link>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-10 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              350 Free Credits on Signup
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              No Credit Card Required
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              Multilingual Voice Support
            </span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-16 max-w-6xl mx-auto w-full">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold">Everything you need to create</h2>
          <p className="text-muted-foreground text-sm mt-2">
            One unified studio for video, image, and audio generation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5"
              >
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-tr border flex items-center justify-center mb-4 ${f.color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-base">{f.title}</h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="px-6 py-16 border-t border-border/60 bg-card/30">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Simple Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold mt-1">
              How VideoFly Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="relative p-6 rounded-2xl bg-card border border-border space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-extrabold text-muted-foreground/30">
                      {s.step}
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="px-6 py-16">
        <div className="max-w-4xl mx-auto rounded-3xl bg-gradient-to-r from-primary/20 via-purple-500/10 to-transparent border border-primary/20 p-8 sm:p-12 text-center space-y-5">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Ready to create your first AI video?
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto text-sm sm:text-base">
            Join creators using VideoFly to turn ideas into stunning videos, images, and voiceovers.
          </p>
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary to-purple-500 hover:opacity-95 shadow-lg shadow-primary/25 transition-all"
          >
            Get Started Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-6 text-center text-xs text-muted-foreground flex flex-col sm:flex-row items-center justify-between max-w-6xl mx-auto w-full gap-2">
        <span>© {new Date().getFullYear()} VideoFly. All rights reserved.</span>
        <div className="flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-primary" />
          Built with Next.js, Neon DB & Cloudflare AI
        </div>
      </footer>
    </main>
  );
}