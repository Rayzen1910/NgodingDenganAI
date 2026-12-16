# CODING_RULES.md — Aturan Main & Konvensi AI Coding Agent

## 1. Konvensi Penamaan & Struktur
* **File & Folder:** Gunakan `kebab-case` untuk nama file utilitas/komponen (misal `prompt-box.tsx`, `dagre-layout.ts`, `design-system-picker.tsx`) dan `PascalCase` untuk nama komponen React yang diekspor (`export function PromptBox()`).
* **Validasi:** Semua input API Route dan Server Action **wajib** divalidasi menggunakan `zod` di baris paling awal handler.
* **Database:** Semua query database harus melewati `src/db/index.ts` menggunakan Drizzle ORM. Dilarang menulis raw SQL string yang rentan SQL injection.
* **Bahasa UI:** Seluruh label, tombol, placeholder, pertanyaan Q&A, dan pesan error yang tampil ke pengguna menggunakan **Bahasa Indonesia** yang natural dan ringkas.

---

## 2. Pola Wajib & Anti-Patterns (Dilarang)
* **Wajib Structured Output untuk `Plan` & Q&A:** Jangan pernah menyuruh LLM menulis pertanyaan pilihan ganda, PRD, Roadmap, dan Task dalam teks bebas lalu di-parse pakai Regex. Selalu gunakan `generateObject` / Zod schema agar sinkron 100%.
* **Routing Model Sesuai Tugas:** Endpoint `/api/plan/generate` wajib menggunakan *thinking model* terbaik (bukan model murahan/non-reasoning) agar arsitektur PRD dan *Sequence Diagram* Mermaid akurat. Gunakan *model tiering* di `src/lib/ai/models.ts` untuk mode `Chat`.
* **Wajib Design System Injection di `Desain`:** Jangan biarkan AI men-generate UI dari prompt kosong tanpa token *Design System* (palet, tipografi, radius). Selalu kunci gaya visual dari halaman utama (`isHomepage: true`) sebelum men-generate halaman turunan.
* **Dilarang Memotong Kredit di Frontend:** Validasi dan pengurangan `credits_balance` hanya boleh dilakukan di backend menggunakan atomic SQL `UPDATE ... WHERE credits_balance >= cost`.
* **Wajib Sandbox Iframe untuk `Desain`:** Jangan pernah me-render HTML/JSX hasil AI menggunakan `dangerouslySetInnerHTML` langsung di DOM utama. Selalu bungkus dalam `<iframe sandbox="allow-scripts">` (tanpa `allow-same-origin`).
* **Keamanan Token CLI:** Token di `/api/design/cli-sync` wajib di-hash dengan SHA-256 sebelum disimpan di database; jangan pernah menyimpan *raw token*.
* **Dilarang Memuat Seluruh Codebase:** Saat mengerjakan satu fitur di sesi AI coding agent, cukup baca file target yang tercantum di `ROADMAP.md` beserta `ENGINEERING.md` dan `CODING_RULES.md`.

---

## 3. Aturan Isolasi Konteks
* **1 Fitur = 1 Sesi Chat Baru:** Jangan mencampur pengerjaan modul `Plan`, `Desain`, `CLI`, dan `Payment` dalam satu thread chat panjang. Selesaikan satu task atomik, commit, lalu buka sesi baru untuk task berikutnya.
* **Cek Tipe Sebelum Commit:** Jalankan `npx tsc --noEmit` setiap selesai mengubah file TypeScript.

---

## 4. Standar Atomic Commits
Gunakan format *Conventional Commits* untuk setiap perubahan logis:
* `chore(setup): ...` — inisialisasi proyek, dependensi, konfigurasi env
* `feat(db): ...` — perubahan skema Drizzle & migrasi
* `feat(auth): ...` — integrasi Better Auth & halaman sign-in
* `feat(plan): ...` — wizard Tech Stack, Q&A pilihan ganda, PRD Mermaid, Roadmap, dan Kanban
* `feat(design): ...` — design system preset, sandboxed iframe, click-to-comment, dan CLI sync
* `feat(chat): ...` — multi-model chat, compare grid, dan web search
* `feat(billing): ...` — sistem kredit, pricing, funnel tracking, dan webhook payment
* `fix(scope): ...` — perbaikan bug spesifik
