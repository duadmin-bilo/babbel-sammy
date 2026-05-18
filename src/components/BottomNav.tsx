import { Link, useRouterState } from "@tanstack/react-router";
import { MessageSquare, LayoutGrid, Users, Settings } from "lucide-react";

const items = [
  { to: "/", label: "Sprechen", icon: MessageSquare },
  { to: "/templates", label: "Templates", icon: LayoutGrid },
  { to: "/profiles", label: "Profile", icon: Users },
  { to: "/settings", label: "Einstellungen", icon: Settings },
];

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="sticky bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/80 pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-2xl items-stretch justify-around">
        {items.map((it) => {
          const active = pathname === it.to;
          const Icon = it.icon;
          return (
            <li key={it.to} className="flex-1">
              <Link
                to={it.to}
                className="flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-on-surface-variant transition-colors"
              >
                <span
                  className={`flex h-8 w-16 items-center justify-center rounded-2xl transition-colors ${
                    active ? "bg-secondary-container text-on-secondary-container" : ""
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className={active ? "text-foreground" : ""}>{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
