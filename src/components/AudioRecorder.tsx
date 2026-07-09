import { useEffect, useRef, useState } from "react";
import { Mic, Square, Play, Trash2 } from "lucide-react";

type Props = {
  value?: string; // data URL
  mimeType?: string;
  onChange: (dataUrl: string | undefined, mimeType: string | undefined) => void;
};

function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

export default function AudioRecorder({ value, mimeType, onChange }: Props) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedRef = useRef<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!recording) return;
    const iv = setInterval(
      () => setElapsed(Math.floor((Date.now() - startedRef.current) / 1000)),
      250,
    );
    return () => clearInterval(iv);
  }, [recording]);

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunksRef.current = [];
      rec.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
      rec.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        const url = await blobToDataURL(blob);
        onChange(url, blob.type);
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRef.current = rec;
      startedRef.current = Date.now();
      setElapsed(0);
      rec.start();
      setRecording(true);
    } catch (e) {
      setError("Mikrofonzugriff nicht möglich. Bitte Berechtigung erteilen.");
      console.error(e);
    }
  };

  const stop = () => {
    mediaRef.current?.stop();
    mediaRef.current = null;
    setRecording(false);
  };

  const play = () => audioRef.current?.play();
  const remove = () => onChange(undefined, undefined);

  return (
    <div className="flex flex-col gap-2 rounded-xl bg-background p-3">
      <div className="flex items-center gap-2">
        {recording ? (
          <button
            onClick={stop}
            className="inline-flex items-center gap-2 rounded-full bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground"
          >
            <Square className="h-4 w-4" /> Stopp ({elapsed}s)
          </button>
        ) : (
          <button
            onClick={start}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            <Mic className="h-4 w-4" /> {value ? "Neu aufnehmen" : "Aufnahme starten"}
          </button>
        )}
        {value && !recording && (
          <>
            <button
              onClick={play}
              className="inline-flex items-center gap-1 rounded-full bg-surface-variant px-3 py-2 text-sm text-on-surface-variant"
            >
              <Play className="h-4 w-4" /> Anhören
            </button>
            <button
              onClick={remove}
              className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm text-destructive"
            >
              <Trash2 className="h-4 w-4" /> Entfernen
            </button>
          </>
        )}
      </div>
      {value && <audio ref={audioRef} src={value} controls className="w-full" />}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
