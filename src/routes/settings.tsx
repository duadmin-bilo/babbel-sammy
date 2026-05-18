import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { Play } from "lucide-react";
import { useDB, type Profile } from "@/lib/db";
import { speak, useVoices } from "@/lib/tts";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
  head: () => ({
    meta: [
      { title: "Einstellungen – Sammys App" },
      { name: "description", content: "Stimme, Geschwindigkeit, Tonlage und Verhalten anpassen." },
    ],
  }),
});

function SettingsPage() {
  const { data, update } = useDB();
  const voices = useVoices();

  // Apply theme
  useEffect(() => {
    if (!data) return;
    const root = document.documentElement;
    const theme = data.settings.theme;
    const dark =
      theme === "dark" ||
      (theme === "system" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
    root.classList.toggle("dark", !!dark);
  }, [data?.settings.theme]);

  if (!data) return <div className="p-4">Lädt…</div>;

  const profile = data.profiles.find((p) => p.id === data.settings.activeProfileId)!;
  const updateProfile = (patch: Partial<Profile>) =>
    update((db) => ({ ...db, profiles: db.profiles.map((p) => (p.id === profile.id ? { ...p, ...patch } : p)) }));

  // Languages from available voices
  const languages = Array.from(new Set(voices.map((v) => v.lang))).sort();
  const filteredVoices = voices.filter((v) => v.lang === profile.lang);

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Einstellungen</h1>
        <p className="text-sm text-muted-foreground">
          Für Profil: <span className="font-medium text-foreground">{profile.name}</span>
        </p>
      </header>

      <section className="rounded-2xl bg-card p-4">
        <h2 className="mb-3 text-base font-medium">Sprachausgabe</h2>

        <div className="flex flex-col gap-3">
          <label className="block">
            <span className="text-sm text-on-surface-variant">Sprache</span>
            <select
              value={profile.lang}
              onChange={(e) => updateProfile({ lang: e.target.value, voiceURI: null })}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2"
            >
              {languages.length === 0 && <option value="de-DE">de-DE</option>}
              {languages.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm text-on-surface-variant">Stimme</span>
            <select
              value={profile.voiceURI ?? ""}
              onChange={(e) => updateProfile({ voiceURI: e.target.value || null })}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2"
            >
              <option value="">Standard</option>
              {filteredVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>
              ))}
            </select>
            {voices.length === 0 && (
              <p className="mt-1 text-xs text-muted-foreground">Stimmen werden geladen…</p>
            )}
          </label>

          <Slider
            label="Geschwindigkeit"
            value={profile.rate}
            min={0.5} max={2} step={0.05}
            onChange={(v) => updateProfile({ rate: v })}
          />
          <Slider
            label="Tonlage"
            value={profile.pitch}
            min={0} max={2} step={0.05}
            onChange={(v) => updateProfile({ pitch: v })}
          />
          <Slider
            label="Lautstärke"
            value={profile.volume}
            min={0} max={1} step={0.05}
            onChange={(v) => updateProfile({ volume: v })}
          />

          <button
            onClick={() => speak("Hallo, so klinge ich.", profile)}
            className="mt-1 inline-flex items-center justify-center gap-2 self-start rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            <Play className="h-4 w-4" /> Stimme testen
          </button>
        </div>
      </section>

      <section className="rounded-2xl bg-card p-4">
        <h2 className="mb-3 text-base font-medium">Verhalten</h2>
        <label className="block">
          <span className="text-sm text-on-surface-variant">Beim Antippen eines Bausteins</span>
          <select
            value={data.settings.templateTapBehavior}
            onChange={(e) =>
              update((db) => ({ ...db, settings: { ...db.settings, templateTapBehavior: e.target.value as "speak" | "insert" } }))
            }
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2"
          >
            <option value="speak">Sofort sprechen</option>
            <option value="insert">In Textfeld einfügen</option>
          </select>
        </label>
      </section>

      <section className="rounded-2xl bg-card p-4">
        <h2 className="mb-3 text-base font-medium">Darstellung</h2>
        <label className="block">
          <span className="text-sm text-on-surface-variant">Design</span>
          <select
            value={data.settings.theme}
            onChange={(e) =>
              update((db) => ({ ...db, settings: { ...db.settings, theme: e.target.value as "light" | "dark" | "system" } }))
            }
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2"
          >
            <option value="light">Hell</option>
            <option value="dark">Dunkel</option>
            <option value="system">System</option>
          </select>
        </label>
      </section>

      <p className="px-2 pb-4 text-center text-xs text-muted-foreground">
        Alle Daten bleiben offline auf diesem Gerät. Die Qualität der Stimmen hängt vom Betriebssystem ab.
      </p>
    </div>
  );
}

function Slider({
  label, value, min, max, step, onChange,
}: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <div className="flex items-center justify-between text-sm">
        <span className="text-on-surface-variant">{label}</span>
        <span className="font-mono text-xs text-muted-foreground">{value.toFixed(2)}</span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="mt-1 w-full accent-primary"
      />
    </label>
  );
}
