import { Routes, Route, Link } from "react-router-dom";
import { BottomNav } from "@/components/BottomNav";
import { WelcomeBanner } from "@/components/WelcomeBanner";
import SpeakPage from "@/pages/Speak";
import TemplatesPage from "@/pages/Templates";
import ProfilesPage from "@/pages/Profiles";
import SettingsPage from "@/pages/Settings";

function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold">404</h1>
        <p className="mt-2 text-sm text-muted-foreground">Seite nicht gefunden.</p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
        >
          Zur Startseite
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-4 pt-4">
        <Routes>
          <Route path="/" element={<SpeakPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/profiles" element={<ProfilesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <BottomNav />
      <WelcomeBanner />
    </div>
  );
}
