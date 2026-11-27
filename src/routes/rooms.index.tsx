import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { RoomCard } from "@/components/RoomCard";
import { useRooms } from "@/lib/store";

export const Route = createFileRoute("/rooms/")({
  head: () => ({
    meta: [
      { title: "Rooms & Villas — Azure Haven" },
      { name: "description", content: "Compare ocean-view rooms, lagoon suites and beachfront pool villas at Azure Haven." },
      { property: "og:title", content: "Rooms & Villas — Azure Haven" },
      { property: "og:description", content: "Ocean-view rooms, suites and pool villas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoomsPage,
});

function RoomsPage() {
  const rooms = useRooms();
  return (
    <SiteLayout>
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h1 className="text-5xl">Rooms & Villas</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">Every stay includes breakfast, Wi-Fi and access to the pool, spa and private beach.</p>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {rooms.map((r) => <RoomCard key={r.slug} room={r} />)}
        </div>
      </section>
    </SiteLayout>
  );
}
