export default function Home() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6 lg:py-16">
      <div className="flex flex-col gap-2">
        <span className="w-fit rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-muted">
          Mode Plan · Desain · Chat
        </span>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Mulai proyek baru
        </h1>
        <p className="max-w-xl text-sm text-muted">
          Tulis idemu satu kali. Planner App menyusun PRD, roadmap, task, dan
          desain UI yang siap kamu kerjakan.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4">
        <label
          htmlFor="prompt"
          className="text-xs font-medium uppercase tracking-[0.12em] text-muted"
        >
          Ide proyek
        </label>
        <textarea
          id="prompt"
          rows={4}
          placeholder="Contoh: aplikasi kasir untuk warung kopi dengan laporan harian…"
          className="mt-2 w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted/70"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[11px] text-muted">
            Sisa kredit: 50
          </p>
          <button
            type="button"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            Buat proyek
          </button>
        </div>
      </div>
    </section>
  );
}
