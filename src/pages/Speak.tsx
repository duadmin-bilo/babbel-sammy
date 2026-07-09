import { useMemo, useRef, useState } from "react";
import { Play, Square, Trash2, Volume2, Mic } from "lucide-react";
import { useDB } from "@/lib/db";
import { speak, stopSpeaking, useSpeaking } from "@/lib/tts";

export default function SpeakPage() {
  const { data, update } = useDB();
  const [text, setText] = useState("");
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const speaking = useSpeaking();

  const profile = data?.profiles.find((p) => p.id === data.settings.activeProfileId);
  const categories = useMemo(
    () =>
      data
        ? data.categories
            .filter((c) => c.profileId === data.settings.activeProfileId)
            .sort((a, b) => a.order - b.order)
        : [],
    [data],
  );
  const currentCatId = activeCat ?? categories[0]?.id ?? null;
  const templates = useMemo(
    () =>
      data && currentCatId
        ? data.templates
            .filter((t) => t.categoryId === currentCatId)
            .sort((a, b) => a.order - b.order)
        : [],
    [data, currentCatId],
  );

  if (!data || !profile) return <div className="p-4 text-muted-foreground">Lädt…</div>;

  const onSpeak = () => speak(text, profile);
  const onClear = () => {
    setText("");
    stopSpeaking();
    taRef.current?.focus();
  };

  const playAudio = (src: string) => {
    stopSpeaking();
    const a = new Audio(src);
    a.play().catch((e) => console.error(e));
  };

  const onTemplateTap = (tpl: { text: string; kind?: "text" | "audio"; audio?: string }) => {
    if (tpl.kind === "audio" && tpl.audio) {
      playAudio(tpl.audio);
      return;
    }
    if (data.settings.templateTapBehavior === "speak") {
      speak(tpl.text, profile);
    } else {
      const next = text ? `${text} ${tpl.text}` : tpl.text;
      setText(next);
      taRef.current?.focus();
    }
  };

  const switchProfile = (id: string) => {
    update((db) => ({ ...db, settings: { ...db.settings, activeProfileId: id } }));
    setActiveCat(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sprechen</h1>
          <p className="text-sm text-muted-foreground">Tippe oder wähle einen Baustein.</p>
        </div>
        <select
          aria-label="Profil"
          value={profile.id}
          onChange={(e) => switchProfile(e.target.value)}
          className="rounded-full border border-border bg-surface-variant px-3 py-2 text-sm text-on-surface-variant"
        >
          {data.profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </header>

      <textarea
        ref={taRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Was möchtest du sagen?"
        autoFocus
        className="min-h-[40vh] w-full resize-none rounded-3xl border-0 bg-surface-variant p-5 text-2xl leading-snug text-foreground placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-ring"
      />

      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onClear}
          className="inline-flex items-center gap-2 rounded-full bg-surface-variant px-5 py-3 text-sm font-medium text-on-surface-variant transition-colors hover:bg-muted"
        >
          <Trash2 className="h-4 w-4" /> Alle löschen
        </button>
        {speaking ? (
          <button
            onClick={stopSpeaking}
            className="inline-flex items-center gap-2 rounded-full bg-destructive px-7 py-4 text-base font-semibold text-destructive-foreground shadow-lg shadow-destructive/30 transition-transform active:scale-95"
          >
            <Square className="h-5 w-5" /> Stopp
          </button>
        ) : (
          <button
            onClick={onSpeak}
            disabled={!text.trim()}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-4 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-95 disabled:opacity-40 disabled:shadow-none"
          >
            <Play className="h-5 w-5" /> Sprechen
          </button>
        )}
      </div>

      {categories.length > 0 && (
        <section className="mt-2">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
            {categories.map((c) => {
              const active = c.id === currentCatId;
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveCat(c.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface-variant text-on-surface-variant hover:bg-muted"
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => onTemplateTap(t)}
                className="group flex flex-col items-start gap-1 rounded-2xl bg-secondary-container p-4 text-left text-on-secondary-container transition-transform active:scale-95"
              >
                <span className="flex items-center gap-2 text-sm font-semibold">
                  {t.kind === "audio" ? (
                    <Mic className="h-4 w-4 opacity-70" />
                  ) : (
                    <Volume2 className="h-4 w-4 opacity-70" />
                  )}
                  {t.title}
                </span>
                <span className="line-clamp-2 text-xs opacity-80">
                  {t.kind === "audio" ? "Audio-Aufnahme" : t.text}
                </span>
              </button>
            ))}
            {templates.length === 0 && (
              <p className="col-span-full rounded-2xl bg-surface-variant p-4 text-sm text-on-surface-variant">
                Keine Bausteine in dieser Kategorie. Füge welche unter „Templates" hinzu.
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
