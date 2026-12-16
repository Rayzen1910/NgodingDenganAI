# ARCHITECTURE.md — Peta Besar Sistem

## 1. Alur Data Utama (*Data Flow*)
1. **Prompt-First Entry (`/`):**
   User memilih mode (`Plan`, `Desain`, `Chat`), melampirkan file/suara jika perlu, dan mengirim prompt. Backend memvalidasi sesi auth (Better Auth) dan saldo kredit, membuat record baru di tabel `projects`, lalu mengarahkan user ke workspace masing-masing.
2. **Alur Mode `Plan` (`/workspace/[id]`):**
   * **Tahap 1 (Tech Stack Picker):** User memilih preferensi teknologi (atau mode otomatis oleh AI) sebelum sesi tanya-jawab dimulai.
   * **Tahap 2 (Q&A Pilihan Ganda):** Chat panel kiri memanggil `POST /api/plan/qa`. AI mengembalikan 3–5 pertanyaan klarifikasi dalam format **pilihan ganda (multiple choice)** terstruktur (+ opsi teks bebas di akhir) untuk menekan halusinasi.
   * **Tahap 3 (Approve Fitur & Structured Generation):** User meninjau daftar fitur inti yang diusulkan, klik *Approve*, lalu endpoint `POST /api/plan/generate` memanggil *thinking model* terbaik dengan **Zod Structured Output** untuk menghasilkan `prdMarkdown` (lengkap dengan **Sequence Diagram Mermaid**), `phases`, `features`, dan `tasks` dalam satu payload sinkron.
   * **Tahap 4 (Persistence, Versioning, & Render):** Server menyimpan versi PRD ke `prd_versions` (`Versi 1`, `Versi 2`, dst.) dan daftar task ke `project_tasks`. Frontend merender 3 tampilan dari satu sumber data: Markdown + Mermaid.js (`PRD` dengan chatbot revisi real-time), React Flow + Dagre auto-layout (`Roadmap`), dan Kanban `dnd-kit` (`Task`).
3. **Alur Mode `Desain` (`/design/[id]`):**
   * **Tahap 1 (Design System & Template):** User memilih preset *Design System* (mengunci palet warna, tipografi, dan gaya komponen anti-slop) serta target viewport (`mobile` | `desktop`).
   * **Tahap 2 (Generate Bertahap & Live Preview):** User men-generate **halaman utama** terlebih dahulu untuk mengunci gaya visual, lalu melanjutkan ke halaman turunan. Kode React + Tailwind CSS dirender di dalam `iframe` terisolasi (`sandbox="allow-scripts"`).
   * **Tahap 3 (Click-to-Comment & CLI Sync):** Script di dalam iframe mengirim selector elemen & koordinat klik via `window.postMessage` ke parent app (`POST /api/design/comment-edit`) untuk revisi selektif. Untuk kebutuhan *coding agent* lokal, tersedia endpoint `GET /api/design/cli-sync` yang diakses oleh CLI pendamping guna mengunduh token *design system* dan file prototipe ke folder proyek lokal.
4. **Alur Mode `Chat` (`/chat/[id]`):**
   * User memilih 1–4 model AI (via OpenRouter).
   * Frontend memanggil `POST /api/chat/compare` secara paralel untuk tiap model dengan prompt dan referensi yang sama persis. Jika toggle *Web* aktif, Tavily Search API menyuntikkan konteks web sebelum streaming. Sistem menerapkan *model tiering* (model *frontier/thinking* bertarif kredit standar, model hemat seperti DeepSeek/Qwen/Kimi bisa bertarif 0 kredit pada paket tertinggi).
5. **Alur Pembayaran, Kredit, & Funnel Analytics (`/pricing`):**
   * **Funnel Tracking:** Microsoft Clarity merekam heatmap dan *session recording* di setiap titik kritis (*Sign-up → Input Prompt → Q&A → Approve → Paywall*). Jika user berhenti sebelum checkout, job pengingat mengirim email transaksi.
   * **Checkout & Webhook:** User membayar via QRIS/e-wallet/VA (Mayar/Midtrans) → webhook `POST /api/webhooks/payment` memverifikasi HMAC signature dan menambahkan saldo ke `users.credits_balance` secara atomik.

---

## 2. Struktur Folder Proyek
```text
src/
├── app/
│   ├── (auth)/sign-in/           # Halaman login Google OAuth & Email
│   ├── (marketing)/              # Beranda prompt-first, /pricing, /galeri, /templates
│   ├── workspace/[id]/           # Split-screen Mode Plan (Wizard + PRD/Roadmap/Task/Desain)
│   ├── design/[id]/              # Workspace AI UI Designer + Click-to-Comment
│   ├── chat/[id]/                # Multi-Model AI Chat & Side-by-Side Compare
│   ├── s/[slug]/                 # Halaman Share Read-Only + tombol "Salin ke akunku"
│   └── api/
│       ├── auth/[...all]/        # Handler Better Auth
│       ├── plan/                 # /qa, /generate, /revise, /sync-codebase
│       ├── design/               # /generate, /comment-edit, /publish, /cli-sync
│       ├── chat/                 # /compare (multi-model streaming)
│       ├── projects/[id]/clone/  # Duplikasi proyek publik ke akun user
│       └── webhooks/payment/     # Webhook Mayar / Midtrans
├── components/
│   ├── layout/                   # Sidebar, Header, ThemeToggle
│   ├── prompt/                   # PromptBox (tab Plan/Desain/Chat, voice, attachment)
│   ├── plan/                     # StackPicker, QaChoices, PrdViewer, MermaidBlock, RoadmapFlow, TaskKanban
│   ├── design/                   # DesignSystemPicker, SandboxedPreview, ViewportToggle, PinCommentOverlay
│   └── chat/                     # ModelSelector, CompareGrid, SearchToggle
├── db/
│   ├── index.ts                  # Koneksi PostgreSQL + Drizzle instance
│   └── schema.ts                 # Definisi seluruh tabel & relasi
├── lib/
│   ├── ai/                       # Konfigurasi OpenRouter, model catalog & tiering, Zod schemas
│   ├── credits.ts                # Helper atomic credit check & deduction
│   ├── dagre-layout.ts           # Auto-layout posisi node React Flow untuk Roadmap
│   └── auth.ts                   # Konfigurasi Better Auth
└── types/                        # TypeScript interfaces bersama
```

---

## 3. Titik Integrasi Eksternal & Infrastruktur
* **OpenRouter API (via Vercel AI SDK):** Gerbang tunggal ke 40+ model AI dengan dukungan *structured output* dan *streaming*.
* **Tavily Search API:** Konteks pencarian web real-time saat toggle *Web* aktif di mode `Chat`.
* **Better Auth:** Manajemen sesi, cookie HTTP-only, dan Google OAuth.
* **Mayar / Midtrans API:** Checkout QRIS/e-wallet/VA dan verifikasi webhook pembayaran.
* **Microsoft Clarity:** Heatmap, *session replay*, dan analisis *drop-off* funnel.
* **Deployment (Docker + Coolify + Cloudflare):** Aplikasi di-containerize dengan Docker dan dikelola lewat Coolify di VPS, dengan Cloudflare untuk DNS, caching, serta *wildcard subdomain* (`*.domainkamu.com`) guna melayani hasil publish mode `Desain`.
