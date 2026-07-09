import { get, set, createStore } from "idb-keyval";
import { useEffect, useState, useCallback } from "react";

const store = createStore("sammys-app", "kv");

export type Profile = {
  id: string;
  name: string;
  voiceURI: string | null;
  lang: string;
  rate: number;
  pitch: number;
  volume: number;
  createdAt: number;
};

export type Category = {
  id: string;
  profileId: string;
  name: string;
  icon: string; // lucide name
  color: string; // oklch / hex
  order: number;
};

export type Template = {
  id: string;
  categoryId: string;
  title: string;
  text: string;
  order: number;
  kind?: "text" | "audio";
  audio?: string; // data URL (base64)
  mimeType?: string;
};

export type Settings = {
  activeProfileId: string;
  theme: "light" | "dark" | "system";
  templateTapBehavior: "insert" | "speak";
};

type DB = {
  profiles: Profile[];
  categories: Category[];
  templates: Template[];
  settings: Settings;
};

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

function seed(): DB {
  const profileId = uid();
  const catGreet = uid();
  const catNeeds = uid();
  const catEmergency = uid();
  const catEveryday = uid();

  return {
    profiles: [
      {
        id: profileId,
        name: "Standard",
        voiceURI: null,
        lang: "de-DE",
        rate: 1,
        pitch: 1,
        volume: 1,
        createdAt: Date.now(),
      },
    ],
    categories: [
      { id: catGreet, profileId, name: "Begrüßung", icon: "Hand", color: "#6750a4", order: 0 },
      { id: catNeeds, profileId, name: "Bedürfnisse", icon: "Heart", color: "#b3261e", order: 1 },
      {
        id: catEmergency,
        profileId,
        name: "Notfall",
        icon: "AlertTriangle",
        color: "#ba1a1a",
        order: 2,
      },
      { id: catEveryday, profileId, name: "Alltag", icon: "Coffee", color: "#7d5260", order: 3 },
    ],
    templates: [
      {
        id: uid(),
        categoryId: catGreet,
        title: "Hallo",
        text: "Hallo, schön dich zu sehen.",
        order: 0,
      },
      { id: uid(), categoryId: catGreet, title: "Tschüss", text: "Auf Wiedersehen!", order: 1 },
      { id: uid(), categoryId: catGreet, title: "Danke", text: "Vielen Dank.", order: 2 },
      {
        id: uid(),
        categoryId: catNeeds,
        title: "Wasser",
        text: "Ich hätte gerne ein Glas Wasser, bitte.",
        order: 0,
      },
      {
        id: uid(),
        categoryId: catNeeds,
        title: "Toilette",
        text: "Ich muss zur Toilette.",
        order: 1,
      },
      {
        id: uid(),
        categoryId: catNeeds,
        title: "Pause",
        text: "Ich brauche kurz eine Pause.",
        order: 2,
      },
      { id: uid(), categoryId: catEmergency, title: "Hilfe", text: "Ich brauche Hilfe!", order: 0 },
      {
        id: uid(),
        categoryId: catEmergency,
        title: "Arzt",
        text: "Bitte rufen Sie einen Arzt.",
        order: 1,
      },
      {
        id: uid(),
        categoryId: catEmergency,
        title: "Schmerzen",
        text: "Ich habe Schmerzen.",
        order: 2,
      },
      { id: uid(), categoryId: catEveryday, title: "Ja", text: "Ja.", order: 0 },
      { id: uid(), categoryId: catEveryday, title: "Nein", text: "Nein.", order: 1 },
      { id: uid(), categoryId: catEveryday, title: "Vielleicht", text: "Vielleicht.", order: 2 },
      {
        id: uid(),
        categoryId: catEveryday,
        title: "Moment",
        text: "Einen Moment bitte.",
        order: 3,
      },
    ],
    settings: {
      activeProfileId: profileId,
      theme: "light",
      templateTapBehavior: "speak",
    },
  };
}

const KEY = "db.v1";
let cache: DB | null = null;
const listeners = new Set<() => void>();

async function load(): Promise<DB> {
  if (cache) return cache;
  const stored = (await get<DB>(KEY, store)) ?? null;
  if (stored) {
    cache = stored;
  } else {
    cache = seed();
    await set(KEY, cache, store);
  }
  return cache;
}

async function save(next: DB) {
  cache = next;
  await set(KEY, next, store);
  listeners.forEach((l) => l());
}

export function useDB() {
  const [data, setData] = useState<DB | null>(cache);

  useEffect(() => {
    let mounted = true;
    load().then((d) => mounted && setData(d));
    const fn = () => setData(cache);
    listeners.add(fn);
    return () => {
      mounted = false;
      listeners.delete(fn);
    };
  }, []);

  const update = useCallback(async (mutator: (db: DB) => DB) => {
    const current = await load();
    await save(mutator(current));
  }, []);

  return { data, update };
}

export const newId = uid;
