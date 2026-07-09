import { useEffect, useState } from "react";
import { Download, Share, X, Sparkles } from "lucide-react";

const STORAGE_KEY = "sammys.welcome.dismissed.v1";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function detectPlatform() {
  if (typeof navigator === "undefined") return "other" as const;
  const ua = navigator.userAgent;
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream;
  const isAndroid = /Android/.test(ua);
  return isIOS ? "ios" : isAndroid ? "android" : "desktop";
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function WelcomeBanner() {
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<"ios" | "android" | "desktop" | "other">("other");
  const [installEvent, setInstallEvent] = useState<BIPEvent | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isStandalone()) return;
    const dismissed = localStorage.getItem(STORAGE_KEY);
    if (!dismissed) setOpen(true);
    setPlatform(detectPlatform());

    const onBIP = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", onBIP);
    return () => window.removeEventListener("beforeinstallprompt", onBIP);
  }, []);

  const close = () => {
    localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
  };

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
    close();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-3 pb-3 sm:bottom-4 sm:px-4">
      <div className="mx-auto max-w-xl rounded-3xl border border-border bg-secondary-container p-4 text-on-secondary-container shadow-2xl shadow-primary/20">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-semibold">Willkommen bei Sammys App</h2>
            <p className="mt-1 text-sm opacity-90">
              Tippe Text ein und lass ihn vorlesen – mit gespeicherten Textbausteinen für schnelle
              Antworten im Alltag. Funktioniert auch offline. Du Bastard. Und jetzt send nudes!
            </p>

            <div className="mt-3 rounded-2xl bg-surface/60 p-3 text-sm">
              <p className="font-medium">So installierst du die App:</p>
              {platform === "ios" && (
                <p className="mt-1 flex items-start gap-1.5 opacity-90">
                  <Share className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>Safari öffnen → „Teilen" → „Zum Home-Bildschirm".</span>
                </p>
              )}
              {platform === "android" && (
                <p className="mt-1 opacity-90">
                  Chrome-Menü (⋮) → „App installieren" oder „Zum Startbildschirm hinzufügen".
                </p>
              )}
              {(platform === "desktop" || platform === "other") && (
                <p className="mt-1 opacity-90">
                  Im Browser-Menü „App installieren" wählen, oder das Install-Symbol in der
                  Adressleiste anklicken.
                </p>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {installEvent && (
                <button
                  onClick={install}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                >
                  <Download className="h-4 w-4" /> Jetzt installieren
                </button>
              )}
              <button
                onClick={close}
                className="inline-flex items-center rounded-full bg-surface px-4 py-2 text-sm font-medium text-foreground"
              >
                Verstanden
              </button>
            </div>
          </div>
          <button
            onClick={close}
            aria-label="Schließen"
            className="rounded-full p-1 text-on-secondary-container/70 transition-colors hover:bg-surface/60"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
