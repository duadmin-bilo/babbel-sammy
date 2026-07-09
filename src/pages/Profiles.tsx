import { useState } from "react";
import { Plus, Pencil, Trash2, Check, Copy, CircleUserRound } from "lucide-react";
import { useDB, newId, type Profile } from "@/lib/db";

export default function ProfilesPage() {
  const { data, update } = useDB();
  const [editing, setEditing] = useState<Profile | null>(null);
  const [newName, setNewName] = useState("");

  if (!data) return <div className="p-4">Lädt…</div>;

  const setActive = (id: string) =>
    update((db) => ({ ...db, settings: { ...db.settings, activeProfileId: id } }));

  const addProfile = () => {
    if (!newName.trim()) return;
    const id = newId();
    update((db) => ({
      ...db,
      profiles: [
        ...db.profiles,
        {
          id,
          name: newName.trim(),
          voiceURI: null,
          lang: "de-DE",
          rate: 1,
          pitch: 1,
          volume: 1,
          createdAt: Date.now(),
        },
      ],
    }));
    setNewName("");
  };

  const duplicate = (p: Profile) => {
    const id = newId();
    update((db) => {
      const cats = db.categories.filter((c) => c.profileId === p.id);
      const catIdMap = new Map(cats.map((c) => [c.id, newId()]));
      const newCats = cats.map((c) => ({ ...c, id: catIdMap.get(c.id)!, profileId: id }));
      const newTpls = db.templates
        .filter((t) => catIdMap.has(t.categoryId))
        .map((t) => ({ ...t, id: newId(), categoryId: catIdMap.get(t.categoryId)! }));
      return {
        ...db,
        profiles: [...db.profiles, { ...p, id, name: `${p.name} (Kopie)`, createdAt: Date.now() }],
        categories: [...db.categories, ...newCats],
        templates: [...db.templates, ...newTpls],
      };
    });
  };

  const remove = (id: string) => {
    if (data.profiles.length <= 1) {
      alert("Mindestens ein Profil muss bleiben.");
      return;
    }
    if (!confirm("Profil samt Kategorien und Bausteinen löschen?")) return;
    update((db) => {
      const catIds = db.categories.filter((c) => c.profileId === id).map((c) => c.id);
      const isActive = db.settings.activeProfileId === id;
      const remaining = db.profiles.filter((p) => p.id !== id);
      return {
        ...db,
        profiles: remaining,
        categories: db.categories.filter((c) => c.profileId !== id),
        templates: db.templates.filter((t) => !catIds.includes(t.categoryId)),
        settings: isActive ? { ...db.settings, activeProfileId: remaining[0].id } : db.settings,
      };
    });
  };

  const save = (p: Profile) => {
    update((db) => ({ ...db, profiles: db.profiles.map((x) => (x.id === p.id ? p : x)) }));
    setEditing(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Jedes Profil hat eigene Templates und Stimme.
        </p>
      </header>

      <div className="flex flex-col gap-2">
        {data.profiles.map((p) => {
          const active = p.id === data.settings.activeProfileId;
          return (
            <div
              key={p.id}
              className={`flex items-center gap-3 rounded-2xl p-4 ${active ? "bg-primary-container text-on-primary-container" : "bg-card"}`}
            >
              <CircleUserRound className="h-8 w-8 shrink-0 opacity-70" />
              <button onClick={() => setActive(p.id)} className="min-w-0 flex-1 text-left">
                <p className="font-medium">{p.name}</p>
                <p className="text-xs opacity-70">
                  {active ? "Aktiv" : "Antippen, um zu aktivieren"}
                </p>
              </button>
              <div className="flex gap-1">
                <button
                  onClick={() => setEditing(p)}
                  className="rounded-full p-2 hover:bg-black/5"
                  aria-label="Umbenennen"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => duplicate(p)}
                  className="rounded-full p-2 hover:bg-black/5"
                  aria-label="Duplizieren"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  onClick={() => remove(p.id)}
                  className="rounded-full p-2 text-destructive hover:bg-black/5"
                  aria-label="Löschen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div className="rounded-2xl bg-secondary-container p-4">
          <label className="text-sm font-medium text-on-secondary-container">Name</label>
          <input
            autoFocus
            value={editing.name}
            onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            className="mt-1 w-full rounded-full border border-border bg-background px-4 py-2 text-sm"
          />
          <div className="mt-3 flex justify-end gap-2">
            <button onClick={() => setEditing(null)} className="rounded-full px-3 py-1.5 text-sm">
              Abbrechen
            </button>
            <button
              onClick={() => save(editing)}
              className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground"
            >
              <Check className="h-4 w-4" /> Speichern
            </button>
          </div>
        </div>
      )}

      <section className="rounded-2xl bg-surface-variant p-4">
        <h2 className="text-sm font-medium text-on-surface-variant">Neues Profil</h2>
        <div className="mt-2 flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addProfile()}
            placeholder="z. B. Arbeit, Familie…"
            className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm"
          />
          <button
            onClick={addProfile}
            className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Anlegen
          </button>
        </div>
      </section>
    </div>
  );
}
