# Product Requirement Document (PRD) — BikinPakeAI Clone

## 1. Problem Statement
Banyak *indie hacker*, *solo developer*, dan pelaku *vibe coding* di Indonesia langsung melompat menulis kode dengan AI tanpa perencanaan matang. Akibatnya, AI coding agent sering mengalami *scope creep*, halusinasi arsitektur, tampilan UI generik (*AI slop*), dan ketidaksinkronan antar fitur. Di sisi lain, pengguna harus berlangganan banyak layanan AI terpisah (untuk planning, desain UI, dan perbandingan model) dengan metode pembayaran kartu kredit internasional yang menyulitkan.

Platform ini hadir sebagai ruang kerja *pre-coding* terpadu berbahasa Indonesia yang menggabungkan perencanaan proyek terstruktur (**Plan**), pembuatan antarmuka anti-slop berbasis *design system* (**Desain**), dan obrolan multi-model (**Chat**) dalam satu tempat dengan pembayaran lokal.

---

## 2. Goals & Success Metrics
* **Tujuan Utama:** Menyediakan satu platform *all-in-one* untuk merencanakan aplikasi hingga siap dieksekusi oleh *coding agent*, mendesain UI secara visual, dan membandingkan berbagai model AI secara adil (*fair benchmark*).
* **Indikator Keberhasilan (Success Metrics):**
  * Waktu dari ide mentah hingga menjadi PRD + Roadmap + Task siap pakai: `< 3 menit`.
  * Minimal 70% proyek yang masuk mode *Plan* berhasil menyelesaikan wizard (*Input → Tech Stack → Q&A Pilihan Ganda → Approve Fitur → Generate*).
  * Tingkat konversi pengguna gratis ke paket berbayar/top-up kredit lokal (QRIS/e-wallet) mencapai `>= 3%`.
  * Latensi *first-token* streaming AI di bawah `1.5 detik`.

---

## 3. Target Users
1. **Vibe Coder & Indie Hacker Indonesia:** Developer atau non-developer yang membangun SaaS/aplikasi dengan bantuan AI agent (Antigravity, Cursor, OpenCode, Claude Code) dan butuh blueprint terstruktur sebelum coding.
2. **Freelancer & Agency Kecil:** Pembuat aplikasi klien yang butuh PRD, estimasi task, serta prototipe UI cepat berbasis *design system* untuk dipresentasikan.
3. **Pelajar & Mahasiswa IT:** Pengguna yang ingin belajar membangun aplikasi dari nol dengan panduan terstruktur dan akses banyak model AI tanpa kartu kredit.

---

## 4. User Stories
* Sebagai **vibe coder**, saya ingin memilih preferensi tech stack lalu menjawab pertanyaan klarifikasi berbentuk pilihan ganda sebelum PRD dibuat, supaya AI tidak berhalusinasi dan saya tidak bingung menjawab pertanyaan teknis.
* Sebagai **developer**, saya ingin melihat hasil perencanaan dalam bentuk dokumen PRD (`.md` dengan *Sequence Diagram* Mermaid), peta node Roadmap, dan papan Kanban Task secara bersamaan, supaya saya bisa melacak progres pengerjaan fitur per fase.
* Sebagai **creator**, saya ingin merevisi PRD lewat chat real-time dengan riwayat versi (`Versi 1`, `Versi 2`) atau menyalin proyek publik orang lain ke akun saya, supaya saya bisa langsung memakainya sebagai konteks untuk *coding agent*.
* Sebagai **builder**, saya ingin memilih *Design System* (palet warna & tipografi) lalu men-generate halaman utama terlebih dahulu sebelum halaman lain, supaya hasil UI rapi (*anti-slop*) dan konsisten.
* Sebagai **pengguna AI aktif**, saya ingin membandingkan jawaban 2 sampai 4 model AI secara paralel dengan prompt dan referensi yang sama persis, supaya saya bisa menilai kualitas output dan efisiensi token tiap model.
* Sebagai **pengguna lokal**, saya ingin membeli kredit atau langganan menggunakan QRIS, e-wallet, atau transfer bank, supaya saya tidak perlu kartu kredit internasional.

---

## 5. Functional Requirements

### Prioritas P0 (Wajib — MVP Inti)
1. **Beranda *Prompt-First* & Navigasi:**
   * Kotak input utama di tengah layar dengan 3 tab mode: `Plan`, `Desain`, dan `Chat`.
   * Mendukung lampiran file/gambar (`+`), input suara (*Bicara*), dan pilihan preset *Template*.
   * Sidebar kiri dengan menu *Proyek baru*, *Chat baru*, *Cari*, *Support*, *Masuk*, dan pengalih tema *Terang / Gelap* (default *Dark Mode*).
2. **Mode `Plan` (Wizard Terstruktur + Split-Screen Workspace):**
   * **Alur Wizard Sebelum Generate (Panel Kiri):**
     1. *Input Ide:* User mengetik ide aplikasi (atau *Sync codebase*).
     2. *Tech Stack Picker:* User memilih preferensi teknologi sendiri atau membiarkan AI memilihkan otomatis.
     3. *Q&A Pilihan Ganda (Multiple Choice):* AI mengajukan 3–5 pertanyaan klarifikasi berbentuk pilihan ganda yang tinggal diklik (plus opsi teks bebas di akhir jika perlu).
     4. *Approve Fitur:* User meninjau dan menyetujui daftar fitur inti sebelum generate dokumen final.
   * **Panel Kanan (4 Tab Sinkron + Chatbot Revisi Real-Time):**
     * `PRD`: Dokumen terstruktur (Overview, Requirements, Core Features, User Flow, **Sequence Diagram Mermaid**, Database Schema, Tech Stack) menggunakan *thinking model* terbaik, lengkap dengan **Version History** (`Versi 1`, `Versi 2`) dan tombol **Unduh (`.md`)**.
     * `Roadmap`: Peta node interaktif (*Proyek → Fase → Fitur → Task*) dengan kontrol *zoom* dan *fit-to-screen*.
     * `Task`: Papan Kanban (`Belum mulai`, `Dikerjakan`, `Selesai`) dan tampilan List, dilengkapi filter fase, filter fitur, dan counter progres (`0/65 selesai`).
     * `Desain`: Tautan/pratinjau UI yang terhubung ke spesifikasi proyek.
3. **Mode `Desain` (AI UI Generator Anti-SLOP):**
   * **Preset *Design System* & Template:** Pilihan tema *design system* (mengunci font/typeface, palet warna, dan gaya komponen) serta preset template (contoh: *Sales CRM*, *Operations Dashboard*).
   * **Alur Generate Bertahap:** Mendukung generate halaman utama terlebih dahulu untuk mengunci gaya visual, lalu generate halaman turunan sesuai *user flow* PRD.
   * **Viewport & Live Preview:** Toggle **HP** (`390px`) vs **Desktop** (`1280px`), dirender di dalam *sandboxed iframe*.
   * **Iterasi Visual:** Edit desain via chat lanjutan dan fitur **komentar pin** (*click-to-comment* pada elemen UI).
4. **Mode `Chat` (Multi-Model Routing & Compare):**
   * Mendukung banyak model AI melalui OpenRouter/AI Gateway dengan strategi **AI Mahal + AI Murah** (model *frontier/thinking* untuk planning & audit, model hemat seperti DeepSeek/Qwen/Kimi bisa bertarif 0 kredit pada paket tertinggi).
   * Fitur **Compare Mode** untuk mengirim 1 prompt (+ referensi yang sama) ke 2–4 model AI secara paralel dalam tampilan bersebelahan.
   * Toggle **Web** (pencarian internet real-time) dan **Thinking** (model reasoning).
5. **Autentikasi & Sistem Kredit:**
   * Login dengan Google OAuth dan Email (Better Auth).
   * Pemotongan saldo kredit otomatis secara atomik per pemakaian AI berdasarkan tarif model/fitur, dengan validasi saldo sebelum eksekusi (`402 Payment Required` jika habis).

### Prioritas P1 (Penting — Ekosistem, CLI, & Monetisasi)
6. **Galeri, Share, & Clone (`/galeri`, `/s/[id]`):**
   * Halaman publik `/s/[id]` mode baca-saja dengan tombol **Salin ke akunku** untuk menduplikasi PRD, Roadmap, dan Task ke akun user.
   * Halaman `/galeri` dengan tab **Website** (karya desain yang dipublish) dan **Template**.
7. **Sync Codebase & CLI Desain:**
   * Di Mode `Plan`: Unggah `.zip` atau tempel struktur repo agar AI menyesuaikan PRD/Task dengan kode yang ada.
   * Di Mode `Desain`: CLI pendamping (`npx ...`) untuk menyinkronkan referensi *design system* dan prototipe HTML/React langsung ke folder proyek lokal *coding agent*.
8. **Publish Subdomain (di Mode `Desain`):**
   * Publikasi hasil desain statis ke URL publik (`slug.domainkamu.com`).
9. **Pricing, Payment Gateway Lokal (`/pricing`), & Funnel Analytics:**
   * Paket terpisah untuk kategori `Plan`, `Desain`, dan `Chat`.
   * Integrasi pembayaran QRIS, e-wallet, dan Virtual Account (Mayar / Midtrans / Xendit) dengan webhook otomatis.
   * Tracking funnel (Microsoft Clarity / event tracking) dari *Sign-up → Input Prompt → Q&A → Approve → Paywall* plus email pengingat transaksi jika user berhenti sebelum checkout.

### Prioritas P2 (Tambahan / Pasca-MVP)
10. **Katalog Starter Kit (`/templates`):** Penjualan template kode berbayar & gratis.
11. **Showcase Perbandingan AI (`/showcase`) & Ranking Tools (`/tools`):** Halaman komunitas untuk membandingkan hasil aplikasi dari berbagai AI.

### Validasi & Error Handling
* Input prompt kosong ditolak di sisi klien dan server.
* Jika LLM gagal mengembalikan JSON valid untuk *Roadmap/Task*, sistem melakukan maksimal 1x *auto-retry* dengan perbaikan skema sebelum menampilkan pesan error ramah pengguna.
* Jika saldo kredit tidak mencukupi saat *streaming* dimulai, proses diblokir sebelum memanggil API LLM.

---

## 6. Non-Functional Requirements
* **Performa:** *Time-to-First-Byte* halaman `< 500ms`; *streaming* respons AI dimulai `< 1.5 detik`.
* **Keamanan:** Kode UI yang di-generate AI **wajib** dijalankan di dalam `iframe` dengan atribut `sandbox="allow-scripts"` (tanpa `allow-same-origin`) untuk mencegah serangan XSS.
* **Responsivitas:** Layout beranda dan workspace harus berfungsi rapi di layar Desktop (`>= 1024px`) dan Mobile (`>= 375px`, dengan panel kanan/kiri berubah menjadi tab switcher di mobile).
* **Reliabilitas:** Pemotongan kredit wajib menggunakan transaksi database atomik (*atomic DB transaction*) agar tidak terjadi *race condition* atau saldo minus.

---

## 7. Scope (In-Scope & Out-of-Scope)
* **In-Scope (Versi 1.0):**
  * Beranda *prompt-first* (Dark & Light mode).
  * Mode `Plan` lengkap (Tech Stack Picker, Q&A pilihan ganda, Approve Fitur, PRD ber-versi + Mermaid + `.md` export, Roadmap node graph, Kanban Task).
  * Mode `Desain` (Preset Design System, HP/Desktop toggle, live preview, edit via chat & komentar).
  * Mode `Chat` (multi-model + compare 2–4 model + Web search & Thinking toggle).
  * Auth, sistem kredit, halaman share `/s/[id]`, dan integrasi payment gateway QRIS.
* **Out-of-Scope (Tidak Dikerjakan di Versi 1.0):**
  * *Full cloud IDE* atau terminal eksekusi kode backend di browser.
  * Layanan *1-on-1 Coaching* / *Consulting* live video call.
  * Aplikasi mobile native (iOS/Android APK).

---

## 8. Ringkasan Tech Stack, Deployment, & Rute Utama
* **Frontend & Backend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui.
* **Database & Auth:** PostgreSQL, Drizzle ORM, Better Auth.
* **AI & Komponen:** Vercel AI SDK, OpenRouter API, React Flow (`@xyflow/react`), `dnd-kit`, Sandboxed Iframe, Mermaid.js, Tavily Search API.
* **Payment & Analytics:** Mayar / Midtrans (QRIS, E-Wallet, VA), Microsoft Clarity.
* **Deployment:** Docker + Coolify di VPS + Cloudflare (termasuk wildcard subdomain untuk publish desain).
* **Rute Utama:** `/`, `/workspace/[id]`, `/design/[id]`, `/chat/[id]`, `/s/[slug]`, `/galeri`, `/templates`, `/pricing`, `/sign-in`.
