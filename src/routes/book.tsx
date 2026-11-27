import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { SiteLayout } from "@/components/SiteLayout";
import { money, nightsBetween, quote } from "@/lib/hotel";
import { addBooking, useRooms } from "@/lib/store";

const searchSchema = z.object({ room: z.string().optional() });

export const Route = createFileRoute("/book")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Book Your Stay — Azure Haven" },
      { name: "description", content: "Choose dates, pick your room and reserve your stay at Azure Haven Hotel & Resort." },
      { property: "og:title", content: "Book Your Stay — Azure Haven" },
      { property: "og:description", content: "Reserve rooms, suites and villas online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BookPage,
});

const guestSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().min(6, "Enter a phone number").max(30),
  notes: z.string().max(500).optional(),
});

const steps = ["Stay", "Guest details", "Review & pay"];
const field = "w-full border bg-background px-3 py-2";

function BookPage() {
  const search = Route.useSearch();
  const [step, setStep] = useState(0);
  const rooms = useRooms();
  const [roomSlug, setRoomSlug] = useState(search.room ?? "");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [guest, setGuest] = useState({ name: "", email: "", phone: "", notes: "" });
  const [error, setError] = useState("");
  const [ref, setRef] = useState("");

  const room = rooms.find((r) => r.slug === roomSlug) ?? rooms[0];
  if (!room) {
    return (
      <SiteLayout>
        <p className="px-6 py-24 text-center">No rooms are available right now.</p>
      </SiteLayout>
    );
  }
  const nights = nightsBetween(checkIn, checkOut);
  const q = quote(room.pricePerNight, nights);
  const today = new Date().toISOString().slice(0, 10);

  const next = () => {
    setError("");
    if (step === 0) {
      if (!checkIn || !checkOut || nights < 1) return setError("Choose a check-out date after check-in.");
      if (checkIn < today) return setError("Check-in can't be in the past.");
      if (guests > room.maxGuests) return setError(`This room fits up to ${room.maxGuests} guests.`);
    }
    if (step === 1) {
      const r = guestSchema.safeParse(guest);
      if (!r.success) return setError(r.error.issues[0]?.message ?? "Check your details");
    }
    setStep(step + 1);
  };

  const confirm = () => {
    const b = addBooking({
      roomSlug: room.slug,
      roomName: room.name,
      guestName: guest.name.trim(),
      email: guest.email.trim(),
      phone: guest.phone.trim(),
      notes: guest.notes.trim(),
      checkIn,
      checkOut,
      guests,
      nights,
      total: q.total,
    });
    setRef(b.ref);
  };

  if (ref) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-xl px-6 py-24 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-accent">Test mode — no payment taken</p>
          <h1 className="mt-3 text-5xl">Thank you, {guest.name.split(" ")[0]}.</h1>
          <p className="mt-4">Your reservation reference is <strong>{ref}</strong>.</p>
          <p className="mt-2 text-muted-foreground">{room.name} · {nights} night{nights > 1 ? "s" : ""} · {money(q.total)}</p>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="text-5xl">Book your stay</h1>
        <ol className="mt-8 flex gap-6 text-sm uppercase tracking-widest">
          {steps.map((s, i) => (
            <li key={s} className={i === step ? "text-accent" : "text-muted-foreground"}>{i + 1}. {s}</li>
          ))}
        </ol>

        <div className="mt-10 grid gap-10 md:grid-cols-3">
          <div className="md:col-span-2 space-y-5">
            {step === 0 && (
              <>
                <label className="block text-sm">Room
                  <select className={field} value={room.slug} onChange={(e) => setRoomSlug(e.target.value)}>
                    {rooms.map((r) => <option key={r.slug} value={r.slug}>{r.name} — {money(r.pricePerNight)}/night</option>)}
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <label className="block text-sm">Check-in
                    <input type="date" min={today} className={field} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
                  </label>
                  <label className="block text-sm">Check-out
                    <input type="date" min={checkIn || today} className={field} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
                  </label>
                </div>
                <label className="block text-sm">Guests
                  <input type="number" min={1} max={room.maxGuests} className={field} value={guests} onChange={(e) => setGuests(Number(e.target.value))} />
                </label>
              </>
            )}
            {step === 1 && (
              <>
                {(["name", "email", "phone"] as const).map((k) => (
                  <label key={k} className="block text-sm capitalize">{k === "name" ? "Full name" : k}
                    <input className={field} type={k === "email" ? "email" : "text"} value={guest[k]} onChange={(e) => setGuest({ ...guest, [k]: e.target.value })} />
                  </label>
                ))}
                <label className="block text-sm">Special requests (optional)
                  <textarea className={field} rows={3} value={guest.notes} onChange={(e) => setGuest({ ...guest, notes: e.target.value })} />
                </label>
              </>
            )}
            {step === 2 && (
              <div className="space-y-2 border bg-card p-6 text-sm">
                <p><strong>{guest.name}</strong> · {guest.email} · {guest.phone}</p>
                <p>{room.name} · {guests} guest{guests > 1 ? "s" : ""}</p>
                <p>{checkIn} → {checkOut}</p>
                <p className="mt-4 bg-secondary p-3">Test payment mode: no card is charged. Real payments can be added later.</p>
              </div>
            )}

            {error && <p className="text-destructive text-sm">{error}</p>}
            <div className="flex gap-3">
              {step > 0 && <button onClick={() => setStep(step - 1)} className="border px-6 py-3 text-sm uppercase tracking-widest">Back</button>}
              {step < 2
                ? <button onClick={next} className="bg-primary px-6 py-3 text-sm uppercase tracking-widest text-primary-foreground">Continue</button>
                : <button onClick={confirm} className="bg-accent px-6 py-3 text-sm uppercase tracking-widest text-accent-foreground">Confirm booking</button>}
            </div>
          </div>

          <aside className="h-fit border bg-card p-6 text-sm">
            <img src={room.image} alt={room.name} className="mb-4 aspect-[4/3] w-full object-cover" loading="lazy" />
            <p className="font-display text-2xl">{room.name}</p>
            <dl className="mt-4 space-y-1">
              <div className="flex justify-between"><dt>{money(room.pricePerNight)} × {nights} nights</dt><dd>{money(q.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Tax (10%)</dt><dd>{money(q.tax)}</dd></div>
              <div className="flex justify-between"><dt>Service fee</dt><dd>{money(q.fee)}</dd></div>
              <div className="flex justify-between border-t pt-2 text-base font-semibold"><dt>Total</dt><dd>{money(q.total)}</dd></div>
            </dl>
          </aside>
        </div>
      </section>
    </SiteLayout>
  );
}
