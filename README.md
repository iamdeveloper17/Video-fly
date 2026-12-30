# VideoFly — AI Video Creation SaaS

VideoFly is a full-stack AI SaaS platform to generate videos, images, and voiceovers from prompts.

## ✨ Features
- 🎬 **AI Video Generator** (Magic Hour API + fallback mock)
- 🎨 **AI Image Generator** (Cloudflare Workers AI — Flux Schnell)
- 🎙️ **Dialogue & Audio** (Edge-TTS multilingual MP3)
- 🔐 **Authentication** (NextAuth Credentials + JWT)
- 💳 **Credits System** (DB-backed 350 free credits per user)
- 📁 **Personal Library** (Videos, images, audio saved to Neon DB)
- 🌗 **Theme System** (CSS variables, one-place color change)

## 🛠 Tech Stack
Next.js 16 (App Router, Turbopack) · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI) · Drizzle ORM · Neon PostgreSQL · NextAuth v5 · Cloudflare Workers AI · Magic Hour API · msedge-tts

## 🚀 Setup
```bash
npm install
# Create .env.local with DATABASE_URL, AUTH_SECRET, MAGIC_HOUR_API_KEY, CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN
npx drizzle-kit push
npm run dev
text

---

## Step 5: Final check & deploy

1. Sab pages test karo — `/dashboard`, `/generate`, `/image-generator`, `/audio-generator`, `/library`, `/pricing`.
2. Credits deduct ho rahe hain, library mein items save ho rahe hain.
3. GitHub par push karo: `git add . && git commit -m "Complete SaaS features" && git push`.
4. **Vercel deploy** (agar chahte ho live link company ko dikhane ke liye):
   - `vercel` CLI install karo ya vercel.com par GitHub repo import karo.
   - Environment variables (`.env.local` wali saari keys) Vercel dashboard mein add karo.
   - Deploy ho jayega, live URL mil jayega.

---

**Ek line mein:** `type` column add karo `videos` table mein, image/audio ko bhi library mein save karo, Library page update karo, Pricing aur Landing page polish karo, README update karo, aur GitHub/Vercel par deploy karo. Ab tumhara project company ko impress karne ke liye **complete, full-stack AI SaaS** hai! 🚀