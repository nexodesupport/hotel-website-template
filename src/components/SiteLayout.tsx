import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { HOTEL } from "@/lib/hotel";

const nav = [
  { to: "/rooms", label: "Rooms" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-display text-2xl tracking-wide text-primary">
            {HOTEL.name}
          </Link>
          <nav className="flex items-center gap-6 text-sm uppercase tracking-widest">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} className="hidden sm:inline hover:text-accent" activeProps={{ className: "text-accent" }}>
                {n.label}
              </Link>
            ))}
            <Link to="/book" className="bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90">
              Book
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-12 sm:grid-cols-3 text-sm">
          <div>
            <p className="font-display text-2xl">{HOTEL.full}</p>
            <p className="mt-2 opacity-80">{HOTEL.address}</p>
          </div>
          <div className="opacity-80">
            <p>{HOTEL.phone}</p>
            <p>{HOTEL.email}</p>
          </div>
          <div className="flex flex-col gap-1 opacity-80">
            {nav.map((n) => (
              <Link key={n.to} to={n.to}>{n.label}</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
