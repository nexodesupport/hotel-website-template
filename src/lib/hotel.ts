import deluxe from "@/assets/room-deluxe.jpg";
import suite from "@/assets/room-suite.jpg";
import villa from "@/assets/room-villa.jpg";

export type Room = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  pricePerNight: number; // USD
  maxGuests: number;
  size: string;
  bed: string;
  image: string;
  amenities: string[];
};

export const HOTEL = {
  name: "Azure Haven",
  full: "Azure Haven Hotel & Resort",
  taxRate: 0.1, // 10% tax
  serviceFee: 25, // flat per stay, USD
  email: "reservations@azurehaven.example",
  phone: "+1 (555) 010-2040",
  address: "1 Lagoon Drive, Coral Bay",
};

export const ROOMS: Room[] = [
  {
    slug: "deluxe-ocean-king",
    name: "Deluxe Ocean King",
    tagline: "Quiet luxury with a sea view",
    description:
      "A serene retreat with floor-to-ceiling windows facing the ocean, a hand-tailored king bed and a marble rain shower.",
    pricePerNight: 280,
    maxGuests: 2,
    size: "42 m²",
    bed: "1 King",
    image: deluxe,
    amenities: ["Ocean view", "Rain shower", "Free Wi-Fi", "Breakfast included", "Minibar"],
  },
  {
    slug: "lagoon-suite",
    name: "Lagoon Suite",
    tagline: "Space to unwind, balcony to dream",
    description:
      "A generous suite with separate lounge, dining nook and a wraparound balcony above the lagoon. Ideal for families.",
    pricePerNight: 460,
    maxGuests: 4,
    size: "78 m²",
    bed: "1 King + Sofa bed",
    image: suite,
    amenities: ["Private balcony", "Living room", "Bathtub", "Breakfast included", "Butler on call"],
  },
  {
    slug: "beachfront-villa",
    name: "Beachfront Pool Villa",
    tagline: "Your own plunge pool, steps from the sand",
    description:
      "A secluded thatched villa with a private plunge pool, tropical garden and direct beach access.",
    pricePerNight: 790,
    maxGuests: 4,
    size: "120 m²",
    bed: "1 King + 2 Twins",
    image: villa,
    amenities: ["Private pool", "Beach access", "Outdoor shower", "All meals option", "Airport transfer"],
  },
];

export const getRoom = (slug: string) => ROOMS.find((r) => r.slug === slug);

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = Date.parse(checkIn + "T00:00:00Z");
  const b = Date.parse(checkOut + "T00:00:00Z");
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

export function quote(pricePerNight: number, nights: number) {
  const subtotal = pricePerNight * nights;
  const tax = Math.round(subtotal * HOTEL.taxRate * 100) / 100;
  const fee = nights > 0 ? HOTEL.serviceFee : 0;
  return { nights, subtotal, tax, fee, total: subtotal + tax + fee };
}

export const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
