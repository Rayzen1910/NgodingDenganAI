# ENGINEERING.md — Skema Database & Kontrak API

## 1. Skema Database (PostgreSQL + Drizzle ORM)

### `users`
* `id` (uuid, PK)
* `email` (text, unique, not null)
* `name` (text)
* `avatar_url` (text)
* `plan_tier` (text, default `'free'` — `'free' | 'starter' | 'pro' | 'ultra' | 'desain' | 'desain_plus' | 'andal' | 'andal_plus' | 'andal_max'`)
* `credits_balance` (integer, default `50`, not null)
* `created_at` (timestamp, default now)

### `projects`
* `id` (uuid, PK)
* `user_id` (uuid, FK -> `users.id`, onDelete cascade)
* `title` (text, not null)
* `mode` (text, not null — `'plan' | 'design' | 'chat'`)
* `plan_stage` (text, default `'stack'` — `'stack' | 'qa' | 'approve' | 'generated'`)
* `tech_stack_json` (jsonb, nullable — pilihan stack dari *Tech Stack Picker*)
* `approved_features_json` (jsonb, nullable — daftar fitur yang disetujui user sebelum generate PRD)
* `is_public` (boolean, default `false`)
* `share_slug` (text, unique, nullable)
* `cloned_from_id` (uuid, nullable)
* `created_at` (timestamp, default now)
* `updated_at` (timestamp, default now)

### `messages`
* `id` (uuid, PK)
* `project_id` (uuid, FK -> `projects.id`, onDelete cascade)
* `role` (text, not null — `'user' | 'assistant' | 'system'`)
* `content` (text, not null)
* `metadata_json` (jsonb, nullable — menyimpan opsi *multiple choice* Q&A atau sumber *Web Search*)
* `model_id` (text, nullable — misal `'deepseek/deepseek-r1'`)
* `compare_group_id` (uuid, nullable — mengelompokkan balasan 2–4 model dalam 1 prompt)
* `created_at` (timestamp, default now)

### `prd_versions`
* `id` (uuid, PK)
* `project_id` (uuid, FK -> `projects.id`, onDelete cascade)
* `version_number` (integer, not null)
* `markdown_content` (text, not null — mencakup *Overview*, *Features*, *User Flow*, *Mermaid Sequence Diagram*, *DB Schema*)
* `roadmap_json` (jsonb, not null — struktur `{ phases, features }` untuk React Flow)
* `created_at` (timestamp, default now)

### `project_tasks`
* `id` (uuid, PK)
* `project_id` (uuid, FK -> `projects.id`, onDelete cascade)
* `phase_name` (text, not null)
* `feature_name` (text, not null)
* `title` (text, not null)
* `description` (text)
* `status` (text, default `'todo'` — `'todo' | 'in_progress' | 'done'`)
* `position` (integer, default `0`)

### `designs`
* `id` (uuid, PK)
* `project_id` (uuid, FK -> `projects.id`, onDelete cascade)
* `design_system_id` (text, default `'default'` — misal `'harvest'`, `'modern-slate'`, `'minimal-light'`)
* `viewport` (text, default `'desktop'` — `'mobile' | 'desktop'`)
* `pages_json` (jsonb, default `'[]'` — array `{ slug, title, is_home, code_jsx }`)
* `comments_json` (jsonb, default `'[]'` — array `{ id, page_slug, x, y, selector, text, resolved }`)
* `published_subdomain` (text, unique, nullable)
* `updated_at` (timestamp, default now)

### `cli_tokens`
* `id` (uuid, PK)
* `user_id` (uuid, FK -> `users.id`, onDelete cascade)
* `token_hash` (text, unique, not null)
* `label` (text, default `'Default CLI'`)
* `last_used_at` (timestamp, nullable)
* `created_at` (timestamp, default now)

### `credit_transactions`
* `id` (uuid, PK)
* `user_id` (uuid, FK -> `users.id`, onDelete cascade)
* `amount` (integer, not null — negatif untuk pemakaian, positif untuk top-up)
* `type` (text, not null — `'usage' | 'topup' | 'subscription' | 'bonus'`)
* `reference_id` (text, nullable — ID invoice payment gateway atau `project_id`)
* `created_at` (timestamp, default now)

**Indeks Penting:**
* `idx_projects_user_id` pada `projects(user_id)`
* `idx_projects_share_slug` pada `projects(share_slug)`
* `idx_tasks_project_status` pada `project_tasks(project_id, status)`
* `idx_messages_project_created` pada `messages(project_id, created_at)`

---

## 2. Kontrak API Utama

### `POST /api/plan/qa`
* **Auth:** Wajib (`401` jika belum login).
* **Request Body (Zod):** `{ projectId: string, techStack?: Record<string, string>, answers?: Array<{ questionId: string, selectedOption: string, customText?: string }>, codebaseContext?: string }`
* **Behavior:** Memvalidasi tahap wizard (`stack` → `qa` → `approve`). Memanggil LLM dengan *structured output* untuk mengembalikan 3–5 pertanyaan pilihan ganda (`{ id, question, options: string[], allowCustom: boolean }`) atau daftar `proposedFeatures` jika Q&A sudah cukup.
* **Response:** `200 OK` `{ stage: 'qa' | 'approve', questions?, proposedFeatures? }`.

### `POST /api/plan/generate`
* **Auth:** Wajib.
* **Request Body (Zod):** `{ projectId: string, approvedFeatures: string[] }`
* **Behavior:** Mengambil riwayat Q&A + `tech_stack_json` + `approvedFeatures`, memanggil *thinking model* terbaik dengan `generateObject` (`{ title, prdMarkdown, phases: [{ name, features: [{ name, tasks: [{ title, description }] }] }] }`). Menyimpan ke `prd_versions` (`version_number` + 1) dan `project_tasks` dalam 1 transaksi DB, mengubah `plan_stage` ke `'generated'`, lalu memotong kredit.
* **Response:** `200 OK` `{ version: number, prdMarkdown, phases, tasks }`.

### `POST /api/plan/revise`
* **Auth:** Wajib.
* **Request Body (Zod):** `{ projectId: string, instruction: string }`
* **Behavior:** Chatbot revisi real-time untuk mengedit bagian PRD yang sudah ada dan menyimpannya sebagai versi baru di `prd_versions`.
* **Response:** Streaming SSE + `version_number` terbaru.

### `PATCH /api/tasks/[taskId]`
* **Auth:** Wajib (verifikasi `project.user_id === session.user.id`).
* **Request Body (Zod):** `{ status?: 'todo' | 'in_progress' | 'done', position?: number }`
* **Response:** `200 OK` `{ task }`.

### `POST /api/design/generate`
* **Auth:** Wajib.
* **Request Body (Zod):** `{ projectId: string, designSystemId: string, pageSlug: string, isHomepage: boolean, viewport: 'mobile' | 'desktop', prompt: string }`
* **Behavior:** Menyuntikkan token *Design System* (palet, font, radius) ke system prompt agar hasil *anti-slop*. Jika `isHomepage: false`, menyertakan kode halaman utama sebagai referensi konsistensi visual. Potong kredit desain, stream kode JSX + Tailwind CSS, lalu simpan ke `designs.pages_json`.

### `POST /api/design/comment-edit`
* **Auth:** Wajib.
* **Request Body (Zod):** `{ projectId: string, pageSlug: string, selector: string, comment: string }`
* **Behavior:** Mengirim `code_jsx` halaman terkait + target `selector` + `comment` ke LLM untuk merevisi elemen spesifik tanpa merusak layout lain.

### `GET /api/design/cli-sync`
* **Auth:** Bearer Token (`cli_tokens.token_hash`).
* **Query:** `?projectId=...`
* **Behavior:** Mengembalikan JSON berisi token *Design System* (`colors`, `fonts`, `cssVariables`) dan seluruh file komponen halaman di `pages_json` agar CLI pendamping dapat menuliskannya langsung ke folder proyek lokal *coding agent*.

### `POST /api/chat/compare`
* **Auth:** Wajib.
* **Request Body (Zod):** `{ projectId: string, message: string, modelIds: string[] (1..4), webSearch: boolean, thinking: boolean }`
* **Behavior:** Jika `webSearch: true`, panggil Tavily API terlebih dahulu. Hitung total kredit berdasarkan *model tiering* (model seperti DeepSeek/Qwen/Kimi bertarif `0` jika `plan_tier === 'andal_max'`). Jalankan stream paralel untuk tiap `modelId` dengan `compare_group_id` yang sama.

### `POST /api/projects/[id]/clone`
* **Auth:** Wajib.
* **Behavior:** Memverifikasi `project.is_public === true`, menduplikasi `projects`, `prd_versions` terbaru, `project_tasks`, dan `designs` ke `user_id` pemanggil.
* **Response:** `201 Created` `{ newProjectId: string }`.

### `POST /api/webhooks/payment`
* **Auth:** Verifikasi HMAC Signature header dari Mayar/Midtrans (`403` jika tidak valid).
* **Behavior:** Idempotent check pada `credit_transactions.reference_id`. Jika belum diproses dan status `PAID`, tambah `users.credits_balance` dan update `plan_tier`.

---

## 3. Aturan Keamanan & Kredit
* **Atomic Credit Deduction:** Selalu gunakan `UPDATE users SET credits_balance = credits_balance - $cost WHERE id = $userId AND credits_balance >= $cost RETURNING credits_balance`. Jika `0 rows` kembali, langsung tolak dengan `402 Payment Required`.
* **Sandboxed Preview:** Iframe pratinjau desain **wajib** memakai `sandbox="allow-scripts"` tanpa `allow-same-origin` agar kode hasil AI tidak bisa membaca `localStorage`, cookie sesi, atau DOM aplikasi utama.
* **CLI Token Security:** Token CLI disimpan dalam bentuk hash SHA-256 di `cli_tokens.token_hash` dan hanya ditampilkan 1 kali saat dibuat.
