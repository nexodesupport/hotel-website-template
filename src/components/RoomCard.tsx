import { Link } from "@tanstack/react-router";
import { money, type Room } from "@/lib/hotel";

export function RoomCard({ room }: { room: Room }) {
  return (
    <Link to="/rooms/$slug" params={{ slug: room.slug }} className="group block bg-card border">
      <div className="overflow-hidden">
        <img src={room.image} alt={room.name} loading="lazy" width={1280} height={896}
          className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      </div>
      <div className="p-6">
        <h3 className="text-2xl">{room.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{room.tagline}</p>
        <div className="mt-4 flex items-baseline justify-between text-sm">
          <span>{room.size} · up to {room.maxGuests} guests</span>
          <span className="text-accent-foreground"><strong className="text-lg">{money(room.pricePerNight)}</strong> / night</span>
        </div>
      </div>
    </Link>
  );
}
