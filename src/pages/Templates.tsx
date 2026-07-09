import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";
import { useDB, newId, type Category, type Template } from "@/lib/db";
import AudioRecorder from "@/components/AudioRecorder";

export default function TemplatesPage() {
  const { data, update } = useDB();
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [editingTpl, setEditingTpl] = useState<Template | null>(null);
  const [newCatName, setNewCatName] = useState("");

  const categories = useMemo(
    () =>
      data
        ? data.categories
            .filter((c) => c.profileId === data.settings.activeProfileId)
            .sort((a, b) => a.order - b.order)
        : [],
    [data],
  );
  const currentCatId = selectedCat ?? categories[0]?.id ?? null;
  const templates = useMemo(
    () =>
      data && currentCatId
        ? data.templates
            .filter((t) => t.categoryId === currentCatId)
            .sort((a, b) => a.order - b.order)
        : [],
    [data, currentCatId],
  );

  if (!data) return <div className="p-4">Lädt…</div>;

  const addCategory = () => {
    if (!newCatName.trim()) return;
    const order = categories.length;
    update((db) => ({
      ...db,
      categories: [
        ...db.categories,
        {
          id: newId(),
          profileId: db.settings.activeProfileId,
          name: newCatName.trim(),
          icon: "Folder",
          color: "#6750a4",
          order,
        },
      ],
    }));
    setNewCatName("");
  };

  const deleteCategory = (id: string) => {
    if (!confirm("Kategorie und alle Bausteine löschen?")) return;
    update((db) => ({
      ...db,
      categories: db.categories.filter((c) => c.id !== id),
      templates: db.templates.filter((t) => t.categoryId !== id),
    }));
    if (selectedCat === id) setSelectedCat(null);
  };

  const saveCategory = (cat: Category) => {
    update((db) => ({ ...db, categories: db.categories.map((c) => (c.id === cat.id ? cat : c)) }));
    setEditingCat(null);
  };

  const addTemplate = () => {
    if (!currentCatId) return;
    const order = templates.length;
    const tpl: Template = {
      id: newId(),
      categoryId: currentCatId,
      title: "Neuer Baustein",
      text: "",
      order,
    };
    update((db) => ({ ...db, templates: [...db.templates, tpl] }));
    setEditingTpl(tpl);
  };

  const saveTemplate = (tpl: Template) => {
    update((db) => ({ ...db, templates: db.templates.map((t) => (t.id === tpl.id ? tpl : t)) }));
    setEditingTpl(null);
  };

  const deleteTemplate = (id: string) => {
    update((db) => ({ ...db, templates: db.templates.filter((t) => t.id !== id) }));
  };

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Templates</h1>
        <p className="text-sm text-muted-foreground">Organisiere deine Bausteine in Kategorien.</p>
      </header>

      <section className="rounded-3xl bg-surface-variant p-3">
        <div className="flex items-center justify-between px-2 pb-2">
          <h2 className="text-sm font-medium text-on-surface-variant">Kategorien</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const active = c.id === currentCatId;
            return (
              <div key={c.id} className="flex items-center gap-1">
                <button
                  onClick={() => setSelectedCat(c.id)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface text-foreground hover:bg-muted"
                  }`}
                >
                  {c.name}
                </button>
                <button
                  onClick={() => setEditingCat(c)}
                  className="rounded-full p-1.5 text-on-surface-variant hover:bg-muted"
                  aria-label="Bearbeiten"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => deleteCategory(c.id)}
                  className="rounded-full p-1.5 text-destructive hover:bg-muted"
                  aria-label="Löschen"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex gap-2 px-1">
          <input
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCategory()}
            placeholder="Neue Kategorie…"
            className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={addCategory}
            className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Hinzu
          </button>
        </div>
      </section>

      {editingCat && (
        <div className="rounded-3xl bg-secondary-container p-4">
          <input
            autoFocus
            value={editingCat.name}
            onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
            className="w-full rounded-full border border-border bg-background px-4 py-2 text-sm"
          />
          <div className="mt-2 flex justify-end gap-2">
            <button
              onClick={() => setEditingCat(null)}
              className="rounded-full px-3 py-1.5 text-sm text-on-surface-variant"
            >
              <X className="inline h-4 w-4" />
            </button>
            <button
              onClick={() => saveCategory(editingCat)}
              className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground"
            >
              <Check className="h-4 w-4" /> Speichern
            </button>
          </div>
        </div>
      )}

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Bausteine</h2>
          <button
            onClick={addTemplate}
            disabled={!currentCatId}
            className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-40"
          >
            <Plus className="h-4 w-4" /> Neu
          </button>
        </div>

        {templates.length === 0 && (
          <p className="rounded-2xl bg-surface-variant p-4 text-sm text-on-surface-variant">
            Noch keine Bausteine in dieser Kategorie.
          </p>
        )}

        {templates.map((t) =>
          editingTpl?.id === t.id ? (
            <div key={t.id} className="rounded-2xl bg-secondary-container p-3">
              <div className="mb-2 flex gap-1 rounded-full bg-background p-1 text-xs">
                <button
                  onClick={() =>
                    setEditingTpl({
                      ...editingTpl,
                      kind: "text",
                      audio: undefined,
                      mimeType: undefined,
                    })
                  }
                  className={`flex-1 rounded-full px-3 py-1.5 font-medium ${(editingTpl.kind ?? "text") === "text" ? "bg-primary text-primary-foreground" : "text-on-surface-variant"}`}
                >
                  Text
                </button>
                <button
                  onClick={() => setEditingTpl({ ...editingTpl, kind: "audio" })}
                  className={`flex-1 rounded-full px-3 py-1.5 font-medium ${editingTpl.kind === "audio" ? "bg-primary text-primary-foreground" : "text-on-surface-variant"}`}
                >
                  Audio
                </button>
              </div>
              <input
                value={editingTpl.title}
                onChange={(e) => setEditingTpl({ ...editingTpl, title: e.target.value })}
                placeholder="Titel"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium"
              />
              {editingTpl.kind === "audio" ? (
                <div className="mt-2">
                  <AudioRecorder
                    value={editingTpl.audio}
                    mimeType={editingTpl.mimeType}
                    onChange={(audio, mimeType) =>
                      setEditingTpl({ ...editingTpl, audio, mimeType })
                    }
                  />
                </div>
              ) : (
                <textarea
                  value={editingTpl.text}
                  onChange={(e) => setEditingTpl({ ...editingTpl, text: e.target.value })}
                  placeholder="Text, der vorgelesen wird"
                  rows={3}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                />
              )}
              <div className="mt-2 flex justify-end gap-2">
                <button
                  onClick={() => setEditingTpl(null)}
                  className="rounded-full px-3 py-1.5 text-sm text-on-surface-variant"
                >
                  Abbrechen
                </button>
                <button
                  onClick={() => saveTemplate(editingTpl)}
                  className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground"
                >
                  <Check className="h-4 w-4" /> Speichern
                </button>
              </div>
            </div>
          ) : (
            <div
              key={t.id}
              className="flex items-start justify-between gap-3 rounded-2xl bg-card p-4 shadow-sm"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium">{t.title}</p>
                {t.kind === "audio" ? (
                  <p className="text-sm text-muted-foreground">🎤 Audio-Aufnahme</p>
                ) : (
                  <p className="line-clamp-2 text-sm text-muted-foreground">{t.text}</p>
                )}
              </div>

              <div className="flex shrink-0 gap-1">
                <button
                  onClick={() => setEditingTpl(t)}
                  className="rounded-full p-2 text-on-surface-variant hover:bg-muted"
                  aria-label="Bearbeiten"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => deleteTemplate(t.id)}
                  className="rounded-full p-2 text-destructive hover:bg-muted"
                  aria-label="Löschen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ),
        )}
      </section>
    </div>
  );
}
