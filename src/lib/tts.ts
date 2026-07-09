import { useEffect, useState } from "react";
import type { Profile } from "./db";

let cachedVoices: SpeechSynthesisVoice[] = [];
const voiceListeners = new Set<(v: SpeechSynthesisVoice[]) => void>();

function loadVoices() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const v = window.speechSynthesis.getVoices();
  if (v.length) {
    cachedVoices = v;
    voiceListeners.forEach((l) => l(v));
  }
}

if (typeof window !== "undefined" && window.speechSynthesis) {
  loadVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
}

export function useVoices() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(cachedVoices);
  useEffect(() => {
    loadVoices();
    const fn = (v: SpeechSynthesisVoice[]) => setVoices(v);
    voiceListeners.add(fn);
    const iv = setInterval(loadVoices, 500);
    const stop = setTimeout(() => clearInterval(iv), 3000);
    return () => {
      voiceListeners.delete(fn);
      clearInterval(iv);
      clearTimeout(stop);
    };
  }, []);
  return voices;
}

export function speak(
  text: string,
  profile: Pick<Profile, "voiceURI" | "lang" | "rate" | "pitch" | "volume">,
) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  if (!text.trim()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = profile.lang || "de-DE";
  u.rate = profile.rate;
  u.pitch = profile.pitch;
  u.volume = profile.volume;
  const voice = cachedVoices.find((v) => v.voiceURI === profile.voiceURI);
  if (voice) u.voice = voice;
  synth.speak(u);
}

export function stopSpeaking() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
}

export function useSpeaking() {
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const iv = setInterval(() => {
      setSpeaking(window.speechSynthesis.speaking);
    }, 200);
    return () => clearInterval(iv);
  }, []);
  return speaking;
}
