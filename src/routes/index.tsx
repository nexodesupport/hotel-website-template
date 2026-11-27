import { createFileRoute, Link } from "@tanstack/react-router";
import hero from "@/assets/hero.jpg";
import { SiteLayout } from "@/components/SiteLayout";
import { RoomCard } from "@/components/RoomCard";
import { useRooms } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Azure Haven Hotel & Resort — Oceanfront Luxury" },
      { name: "description", content: "Oceanfront suites, private pool villas and an infinity pool at Azure Haven. Book your stay online." },
      { property: "og:title", content: "Azure Haven Hotel & Resort" },
      { property: "og:description", content: "Oceanfront suites and private pool villas. Book online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const perks = [
  ["Infinity Pool", "Swim at the edge of the horizon."],
  ["Spa & Wellness", "Ocean-inspired rituals and massages."],
  ["Fine Dining", "Fresh catch and island flavours nightly."],
  ["Private Beach", "White sand reserved for our guests."],
];

function Home() {
  const rooms = useRooms();
  return (
    <SiteLayout>
      <section className="relative h-[88vh] min-h-[560px] overflow-hidden">
        <img src={hero} alt="Infinity pool at sunset" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ background: "var(--hero-overlay)" }} />
        <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-end px-6 pb-20 text-primary-foreground">
          <p className="text-sm uppercase tracking-[0.3em]">Coral Bay · Est. 1998</p>
          <h1 className="mt-4 max-w-3xl text-5xl leading-tight sm:text-7xl">Where the ocean slows time.</h1>
          <div className="mt-8 flex gap-4">
            <Link to="/book" className="bg-accent px-6 py-3 text-accent-foreground uppercase tracking-widest text-sm">Book your stay</Link>
            <Link to="/rooms" className="border border-primary-foreground px-6 py-3 uppercase tracking-widest text-sm">View rooms</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <p className="text-sm uppercase tracking-[0.3em] text-accent">Accommodation</p>
        <h2 className="mt-2 text-4xl sm:text-5xl">Rooms, suites & villas</h2>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {rooms.map((r) => <RoomCard key={r.slug} room={r} />)}
        </div>
      </section>

      <section className="bg-secondary">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map(([t, d]) => (
            <div key={t} className="border-t border-accent pt-4">
              <h3 className="text-2xl">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
