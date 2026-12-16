# ROADMAP.md — Rencana Eksekusi Atomic Tasks

Kerjakan tahapan di bawah ini **secara berurutan**. Buka **sesi chat baru** untuk setiap langkah agar konteks AI coding agent tetap bersih, hemat token, dan minim halusinasi.

### Tahap 1: Setup Proyek & UI Dasar

* **Target File:** `package.json`, `src/app/layout.tsx`, `src/components/layout/sidebar.tsx`

* **Tugas:** Inisialisasi Next.js 15 + TypeScript + Tailwind CSS + shadcn/ui. Pasang tema dark mode navy + aksen oranye-merah sebagai default dengan toggle Terang/Gelap.

* **Commit:** `chore(setup): init nextjs app with dark theme and sidebar layout`

### Tahap 2: Skema Database & Better Auth

* **Target File:** `src/db/schema.ts`, `src/db/index.ts`, `src/lib/auth.ts`, `src/app/api/auth/[...all]/route.ts`

* **Tugas:** Implementasikan seluruh tabel dari `ENGINEERING.md` (`users`, `projects`, `messages`, `prd_versions`, `project_tasks`, `designs`, `cli_tokens`, `credit_transactions`) ke Drizzle ORM, jalankan migrasi PostgreSQL, dan aktifkan Better Auth (Google OAuth + Email).

* **Commit:** `feat(db): add drizzle schema and better-auth configuration`

### Tahap 3: Helper Kredit & AI Gateway (Model Tiering)

* **Target File:** `src/lib/credits.ts`, `src/lib/ai/openrouter.ts`, `src/lib/ai/models.ts`

* **Tugas:** Buat katalog model OpenRouter dengan *model tiering* (thinking model terbaik untuk `Plan`, model hemat seperti DeepSeek/Qwen/Kimi bertarif 0 kredit pada paket tertinggi) dan fungsi transaksi atomik `deductCredits(userId, cost)`.

* **Commit:** `feat(ai): configure openrouter provider, model tiering, and credit helper`

### Tahap 4: Beranda *Prompt-First*

* **Target File:** `src/app/(marketing)/page.tsx`, `src/components/prompt/prompt-box.tsx`

* **Tugas:** Bangun kotak input prompt utama dengan tab switcher (`Plan`, `Desain`, `Chat`), tombol lampiran, input suara (Web Speech API), preset template, serta grid preview PRD publik di bawahnya.

* **Commit:** `feat(home): build prompt-first landing page with mode switcher`

### Tahap 5: Mode `Plan` — Wizard Q&A Pilihan Ganda & Structured Generator

* **Target File:** `src/app/api/plan/qa/route.ts`, `src/app/api/plan/generate/route.ts`, `src/app/api/plan/revise/route.ts`

* **Tugas:** Buat endpoint wizard (`Tech Stack Picker → Q&A Multiple Choice → Approve Fitur`), endpoint `generateObject` berbasis *thinking model* untuk menghasilkan `prdMarkdown` (dengan *Sequence Diagram Mermaid*), `phases`, dan `tasks` sekaligus ke DB, serta endpoint revisi PRD real-time.

* **Commit:** `feat(plan): add structured qa wizard, plan generator, and revise api`

### Tahap 6: Mode `Plan` — Split-Screen Workspace (PRD, Mermaid, Roadmap, Task)

* **Target File:** `src/app/workspace/[id]/page.tsx`, `src/components/plan/stack-picker.tsx`, `src/components/plan/qa-choices.tsx`, `src/components/plan/prd-viewer.tsx`, `src/components/plan/mermaid-block.tsx`, `src/components/plan/roadmap-flow.tsx`, `src/components/plan/task-kanban.tsx`, `src/lib/dagre-layout.ts`

* **Tugas:** Bangun workspace split-screen (wizard & chat revisi di kiri, 4 tab di kanan). Integrasikan `react-markdown` + Mermaid.js + switcher Version History + unduh `.md` di tab PRD, React Flow + Dagre di tab Roadmap, dan `dnd-kit` Kanban + filter fase + progress bar di tab Task.

* **Commit:** `feat(plan): build split-screen workspace with wizard, mermaid prd, roadmap, and kanban`

### Tahap 7: Mode `Desain` — Design System Preset & Sandboxed Preview

* **Target File:** `src/app/api/design/generate/route.ts`, `src/app/design/[id]/page.tsx`, `src/components/design/design-system-picker.tsx`, `src/components/design/sandboxed-preview.tsx`

* **Tugas:** Buat pemilih preset *Design System* (anti-slop), alur generate halaman utama terlebih dahulu (`isHomepage: true`) sebelum halaman turunan, toggle viewport `HP` vs `Desktop`, dan render di `<iframe sandbox="allow-scripts">`.

* **Commit:** `feat(design): add design system presets and sandboxed live preview`

### Tahap 8: Mode `Desain` — Click-to-Comment & CLI Sync

* **Target File:** `src/components/design/pin-comment-overlay.tsx`, `src/app/api/design/comment-edit/route.ts`, `src/app/api/design/cli-sync/route.ts`

* **Tugas:** Tambahkan listener klik elemen di iframe (`postMessage`), pin komentar di atas preview, endpoint revisi selektif, serta endpoint `/api/design/cli-sync` (dengan Bearer `cli_tokens`) untuk menyinkronkan prototipe ke folder proyek lokal *coding agent*.

* **Commit:** `feat(design): add click-to-comment editor and cli sync endpoint`

### Tahap 9: Mode `Chat` — Multi-Model & Compare Grid

* **Target File:** `src/app/api/chat/compare/route.ts`, `src/app/chat/[id]/page.tsx`, `src/components/chat/compare-grid.tsx`

* **Tugas:** Implementasikan pemilihan 1–4 model AI paralel dengan prompt & referensi yang sama, toggle `Web` (Tavily Search API), dan toggle `Thinking` dalam tampilan grid bersebelahan.

* **Commit:** `feat(chat): implement multi-model parallel compare and web search`

### Tahap 10: Galeri, Share `/s/[slug]`, & Clone Project

* **Target File:** `src/app/s/[slug]/page.tsx`, `src/app/api/projects/[id]/clone/route.ts`, `src/app/(marketing)/galeri/page.tsx`

* **Tugas:** Bangun halaman publik read-only dengan tombol *Salin ke akunku* serta halaman `/galeri` untuk menampilkan karya website dan template publik.

* **Commit:** `feat(gallery): add public project sharing, cloning, and gallery page`

### Tahap 11: Pricing, Webhook Payment Lokal, & Funnel Analytics

* **Target File:** `src/app/(marketing)/pricing/page.tsx`, `src/app/api/webhooks/payment/route.ts`, `src/app/layout.tsx`

* **Tugas:** Bangun halaman harga 3 tab (`Plan`, `Desain`, `Chat`), integrasikan checkout QRIS/e-wallet (Mayar/Midtrans), tangani webhook penambahan kredit otomatis, serta pasang script Microsoft Clarity untuk memantau *drop-off* funnel menuju paywall.

* **Commit:** `feat(billing): add pricing tiers, payment webhook, and clarity funnel tracking`