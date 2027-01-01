"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { DashboardShell } from "@/components/dashboard-shell";
import {
  Check,
  Zap,
  Crown,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  HelpCircle,
} from "lucide-react";

const plans = [
  {
    name: "Free",
    monthlyPrice: 0,
    yearlyPrice: 0,
    credits: "350 credits",
    icon: Zap,
    desc: "Perfect to explore AI creation.",
    features: [
      "AI Video Generator",
      "AI Image Generator (Flux)",
      "Multilingual Voiceovers",
      "Standard Render Queue",
      "Community Support",
    ],
    cta: "Current Plan",
    highlight: false,
  },
  {
    name: "Pro",
    monthlyPrice: 19,
    yearlyPrice: 15,
    credits: "2,000 credits/mo",
    icon: Sparkles,
    desc: "For creators & content marketers.",
    features: [
      "Everything in Free",
      "Priority Rendering Queue",
      "HD 1080p Video Export",
      "Commercial License",
      "No Watermark",
      "Email Support",
    ],
    cta: "Upgrade to Pro",
    highlight: true,
  },
  {
    name: "Studio",
    monthlyPrice: 49,
    yearlyPrice: 39,
    credits: "6,000 credits/mo",
    icon: Crown,
    desc: "For teams & agencies at scale.",
    features: [
      "Everything in Pro",
      "4K Video Export",
      "Full REST API Access",
      "Team Workspace (5 seats)",
      "Dedicated Account Manager",
      "Custom Models",
    ],
    cta: "Upgrade to Studio",
    highlight: false,
  },
];

const faqs = [
  {
    q: "How do credits work?",
    a: "Each video uses 10 credits, images use 5 credits, and voiceovers are included free.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes, you can downgrade or cancel anytime from your billing portal.",
  },
  {
    q: "Do you offer commercial usage?",
    a: "All assets generated on Pro and Studio plans come with a full commercial license.",
  },
];

export default function PricingPage() {
  const { data: session } = useSession();
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  const userCredits = (session?.user as any)?.credits ?? 350;

  return (
    <DashboardShell>
      <div className="max-w-6xl mx-auto space-y-12 pb-12">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            Flexible Pricing
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Pricing & Credits
          </h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Choose a plan that scales with your AI video, image, and voiceover creation needs.
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center p-1 rounded-xl bg-card border border-border mt-4">
            <button
              onClick={() => setBilling("monthly")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                billing === "monthly"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBilling("yearly")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                billing === "yearly"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Yearly
              <span className="text-[10px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded-full">
                Save 20%
              </span>
            </button>
          </div>

          <p className="text-xs text-muted-foreground pt-1">
            Current balance: <strong className="text-primary">{userCredits} credits</strong>
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const price = billing === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
            const isCurrent = plan.name === "Free";

            return (
              <div
                key={plan.name}
                className={`relative rounded-2xl p-6 flex flex-col justify-between transition-all ${
                  plan.highlight
                    ? "bg-gradient-to-b from-primary/15 via-card to-card border-2 border-primary shadow-xl shadow-primary/10 md:-translate-y-2"
                    : "bg-card border border-border hover:border-primary/40"
                }`}
              >
                {plan.highlight && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[11px] font-bold bg-gradient-to-r from-primary to-purple-500 text-white px-4 py-1 rounded-full shadow-md">
                    MOST POPULAR
                  </span>
                )}

                <div className="space-y-5">
                  {/* Plan Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          plan.highlight
                            ? "bg-primary text-primary-foreground"
                            : "bg-primary/10 text-primary"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">{plan.name}</h2>
                        <p className="text-xs text-muted-foreground">{plan.desc}</p>
                      </div>
                    </div>
                  </div>

                  {/* Price */}
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold">${price}</span>
                      <span className="text-sm text-muted-foreground">/month</span>
                    </div>
                    {billing === "yearly" && price > 0 && (
                      <p className="text-[11px] text-green-400 mt-0.5">
                        Billed annually • Save ${(plan.monthlyPrice - plan.yearlyPrice) * 12}/yr
                      </p>
                    )}
                    <p className="text-sm text-primary font-semibold mt-2">
                      {plan.credits}
                    </p>
                  </div>

                  {/* Features */}
                  <ul className="space-y-2.5 pt-2 border-t border-border/60">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm">
                        <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA */}
                <div className="mt-8">
                  {isCurrent ? (
                    <div className="w-full py-2.5 px-4 rounded-xl border border-border bg-muted/40 text-center text-sm font-semibold text-muted-foreground">
                      {plan.cta}
                    </div>
                  ) : (
                    <Link
                      href="/dashboard"
                      className={`group relative w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all overflow-hidden ${
                        plan.highlight
                          ? "text-white bg-gradient-to-r from-primary to-purple-500 hover:opacity-95 shadow-lg shadow-primary/25"
                          : "bg-background border border-border hover:border-primary/60 hover:text-primary"
                      }`}
                    >
                      <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                      {plan.cta}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Trust + Mini FAQ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          {faqs.map((f) => (
            <div
              key={f.q}
              className="p-5 rounded-2xl bg-card border border-border space-y-1.5"
            >
              <div className="flex items-center gap-2 font-semibold text-sm">
                <HelpCircle className="w-4 h-4 text-primary" />
                {f.q}
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="w-4 h-4 text-green-400" />
          Secure billing • Cancel anytime • Instant credit top-up
        </div>
      </div>
    </DashboardShell>
  );
}