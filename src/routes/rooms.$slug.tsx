import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { getRoom, money } from "@/lib/hotel";
import { useRooms } from "@/lib/store";

export const Route = createFileRoute("/rooms/$slug")({
  loader: ({ params }) => {
    return { slug: params.slug, seed: getRoom(params.slug) ?? null };
  },
  head: ({ loaderData }) => {
    const r = loaderData?.seed;
    const title = r ? `${r.name} — Azure Haven` : "Room not found — Azure Haven";
    const desc = r?.description ?? "This room could not be found.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(r ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-xl px-6 py-32 text-center">
        <h1 className="text-4xl">Room not found</h1>
        <Link to="/rooms" className="mt-6 inline-block underline">See all rooms</Link>
      </div>
    </SiteLayout>
  ),
  component: RoomPage,
});

function RoomPage() {
  const { slug } = Route.useLoaderData();
  const room = useRooms().find((r) => r.slug === slug);
  if (!room) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-xl px-6 py-32 text-center">
          <h1 className="text-4xl">Room not found</h1>
          <Link to="/rooms" className="mt-6 inline-block underline">See all rooms</Link>
        </div>
      </SiteLayout>
    );
  }
  return (
    <SiteLayout>
      <img src={room.image} alt={room.name} width={1280} height={896} className="h-[60vh] w-full object-cover" />
      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-3">
        <div className="md:col-span-2">
          <p className="text-sm uppercase tracking-[0.3em] text-accent">{room.tagline}</p>
          <h1 className="mt-2 text-5xl">{room.name}</h1>
          <p className="mt-6 text-lg leading-relaxed">{room.description}</p>
          <h2 className="mt-10 text-3xl">Amenities</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {room.amenities.map((a) => <li key={a} className="border-l-2 border-accent pl-3">{a}</li>)}
          </ul>
        </div>
        <aside className="h-fit border bg-card p-6">
          <p className="text-3xl font-display">{money(room.pricePerNight)} <span className="text-base text-muted-foreground">/ night</span></p>
          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between"><dt>Size</dt><dd>{room.size}</dd></div>
            <div className="flex justify-between"><dt>Beds</dt><dd>{room.bed}</dd></div>
            <div className="flex justify-between"><dt>Guests</dt><dd>Up to {room.maxGuests}</dd></div>
          </dl>
          <Link to="/book" search={{ room: room.slug }} className="mt-6 block bg-primary py-3 text-center uppercase tracking-widest text-sm text-primary-foreground">
            Book this room
          </Link>
        </aside>
      </section>
    </SiteLayout>
  );
}
