import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { HOTEL, money, type Room } from "@/lib/hotel";
import {
  deleteBooking,
  deleteRoom,
  resetAll,
  saveRoom,
  setBookingStatus,
  slugify,
  useStore,
  type Booking,
  type BookingStatus,
} from "@/lib/store";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: `Admin — ${HOTEL.name}` }, { name: "robots", content: "noindex,nofollow" }],
  }),
  component: AdminPage,
});

const SESSION_KEY = "azure-haven:admin";
const PASSWORD = (import.meta.env["VITE_ADMIN_PASSWORD"] as string | undefined) || "admin123";

const STATUSES: BookingStatus[] = ["pending", "confirmed", "completed", "cancelled"];
const STATUS_STYLE: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-emerald-100 text-emerald-900",
  completed: "bg-sky-100 text-sky-900",
  cancelled: "bg-red-100 text-red-900",
};

const input = "w-full border bg-background px-3 py-2 text-sm";
const btn = "px-4 py-2 text-xs uppercase tracking-widest";
const btnPrimary = `${btn} bg-primary text-primary-foreground hover:bg-primary/90`;
const btnGhost = `${btn} border hover:bg-secondary`;
const btnDanger = `${btn} border border-destructive text-destructive hover:bg-destructive hover:text-white`;

function AdminPage() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    try {
      setAuthed(window.sessionStorage.getItem(SESSION_KEY) === "1");
    } catch {
      setAuthed(false);
    }
    setReady(true);
  }, []);

  if (!ready) return <div className="min-h-screen bg-secondary" />;
  if (!authed) {
    return (
      <Login
        onSuccess={() => {
          try {
            window.sessionStorage.setItem(SESSION_KEY, "1");
          } catch {
            // ignore
          }
          setAuthed(true);
        }}
      />
    );
  }
  return (
    <Dashboard
      onLogout={() => {
        try {
          window.sessionStorage.removeItem(SESSION_KEY);
        } catch {
          // ignore
        }
        setAuthed(false);
      }}
    />
  );
}

function Login({ onSuccess }: { onSuccess: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary px-4">
      <form
        className="w-full max-w-sm space-y-4 border bg-card p-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (pw === PASSWORD) onSuccess();
          else setError("Incorrect password.");
        }}
      >
        <h1 className="text-3xl">Admin sign in</h1>
        <p className="text-sm text-muted-foreground">{HOTEL.full}</p>
        <input
          type="password"
          autoFocus
          className={input}
          placeholder="Password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <button className={`${btnPrimary} w-full py-3`}>Sign in</button>
        <Link to="/" className="block text-center text-sm underline">
          Back to site
        </Link>
      </form>
    </div>
  );
}

type Tab = "overview" | "bookings" | "rooms";

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("overview");
  const tabs: [Tab, string][] = [
    ["overview", "Overview"],
    ["bookings", "Bookings"],
    ["rooms", "Rooms"],
  ];
  return (
    <div className="min-h-screen bg-secondary/40">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <p className="font-display text-2xl text-primary">{HOTEL.name} · Admin</p>
          <div className="flex items-center gap-3">
            <Link to="/" className={btnGhost}>
              View site
            </Link>
            <button onClick={onLogout} className={btnGhost}>
              Sign out
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-6 px-6">
          {tabs.map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`border-b-2 py-3 text-sm uppercase tracking-widest ${
                tab === k ? "border-accent text-accent-foreground font-semibold" : "border-transparent text-muted-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        {tab === "overview" && <Overview goBookings={() => setTab("bookings")} />}
        {tab === "bookings" && <Bookings />}
        {tab === "rooms" && <Rooms />}
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border bg-card p-5">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-4xl">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`inline-block px-2 py-1 text-xs capitalize ${STATUS_STYLE[status]}`}>{status}</span>
  );
}

function Overview({ goBookings }: { goBookings: () => void }) {
  const { bookings, rooms } = useStore();
  const pending = bookings.filter((b) => b.status === "pending").length;
  const revenue = bookings
    .filter((b) => b.status === "confirmed" || b.status === "completed")
    .reduce((sum, b) => sum + b.total, 0);
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total bookings" value={bookings.length} />
        <Stat label="Pending" value={pending} />
        <Stat label="Revenue (confirmed)" value={money(revenue)} />
        <Stat label="Rooms listed" value={rooms.length} />
      </div>
      <section className="border bg-card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl">Recent bookings</h2>
          <button onClick={goBookings} className="text-sm underline">
            View all
          </button>
        </div>
        {bookings.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No bookings yet.</p>
        ) : (
          <ul className="mt-4 divide-y text-sm">
            {bookings.slice(0, 5).map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span>
                  <strong>{b.guestName}</strong> · {b.roomName} · {b.checkIn} → {b.checkOut}
                </span>
                <span className="flex items-center gap-3">
                  {money(b.total)} <StatusBadge status={b.status} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function toCsv(rows: Booking[]) {
  const head = ["Ref", "Guest", "Email", "Phone", "Room", "Check-in", "Check-out", "Guests", "Nights", "Total", "Status", "Created"];
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = rows.map((b) =>
    [b.ref, b.guestName, b.email, b.phone, b.roomName, b.checkIn, b.checkOut, b.guests, b.nights, b.total, b.status, b.createdAt]
      .map(esc)
      .join(","),
  );
  return [head.map(esc).join(","), ...lines].join("\n");
}

function Bookings() {
  const bookings = useStore().bookings;
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<BookingStatus | "all">("all");
  const [open, setOpen] = useState<string | null>(null);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return bookings.filter(
      (b) =>
        (status === "all" || b.status === status) &&
        (!term ||
          [b.ref, b.guestName, b.email, b.phone, b.roomName].some((v) => v.toLowerCase().includes(term))),
    );
  }, [bookings, q, status]);

  const exportCsv = () => {
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bookings.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <input
          className={`${input} max-w-xs`}
          placeholder="Search name, email, ref, room…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          className={`${input} max-w-[10rem]`}
          value={status}
          onChange={(e) => setStatus(e.target.value as BookingStatus | "all")}
        >
          <option value="all">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </select>
        <button onClick={exportCsv} disabled={rows.length === 0} className={`${btnGhost} ml-auto disabled:opacity-40`}>
          Export CSV
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="border bg-card p-8 text-center text-sm text-muted-foreground">No bookings found.</p>
      ) : (
        <div className="overflow-x-auto border bg-card">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-secondary text-xs uppercase tracking-widest">
              <tr>
                <th className="p-3">Ref</th>
                <th className="p-3">Guest</th>
                <th className="p-3">Room</th>
                <th className="p-3">Stay</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <BookingRow key={b.id} b={b} open={open === b.id} toggle={() => setOpen(open === b.id ? null : b.id)} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function BookingRow({ b, open, toggle }: { b: Booking; open: boolean; toggle: () => void }) {
  return (
    <>
      <tr className="border-t align-top">
        <td className="p-3 font-mono text-xs">{b.ref}</td>
        <td className="p-3">
          {b.guestName}
          <div className="text-xs text-muted-foreground">{b.email}</div>
        </td>
        <td className="p-3">{b.roomName}</td>
        <td className="p-3 whitespace-nowrap">
          {b.checkIn} → {b.checkOut}
          <div className="text-xs text-muted-foreground">
            {b.nights} night{b.nights === 1 ? "" : "s"} · {b.guests} guest{b.guests === 1 ? "" : "s"}
          </div>
        </td>
        <td className="p-3">{money(b.total)}</td>
        <td className="p-3">
          <select
            className={`border px-2 py-1 text-xs capitalize ${STATUS_STYLE[b.status]}`}
            value={b.status}
            onChange={(e) => setBookingStatus(b.id, e.target.value as BookingStatus)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </td>
        <td className="p-3 text-right">
          <button onClick={toggle} className="text-xs underline">
            {open ? "Hide" : "Details"}
          </button>
        </td>
      </tr>
      {open && (
        <tr className="border-t bg-secondary/40">
          <td colSpan={7} className="p-4 text-sm">
            <div className="grid gap-2 sm:grid-cols-2">
              <p>Phone: {b.phone}</p>
              <p>Booked: {new Date(b.createdAt).toLocaleString()}</p>
              <p className="sm:col-span-2">Requests: {b.notes || "—"}</p>
            </div>
            <button
              className={`${btnDanger} mt-4`}
              onClick={() => {
                if (window.confirm(`Delete booking ${b.ref}?`)) deleteBooking(b.id);
              }}
            >
              Delete booking
            </button>
          </td>
        </tr>
      )}
    </>
  );
}

type RoomForm = {
  name: string;
  tagline: string;
  description: string;
  pricePerNight: string;
  maxGuests: string;
  size: string;
  bed: string;
  image: string;
  amenities: string;
};

const emptyForm: RoomForm = {
  name: "",
  tagline: "",
  description: "",
  pricePerNight: "",
  maxGuests: "2",
  size: "",
  bed: "",
  image: "",
  amenities: "",
};

const toForm = (r: Room): RoomForm => ({
  name: r.name,
  tagline: r.tagline,
  description: r.description,
  pricePerNight: String(r.pricePerNight),
  maxGuests: String(r.maxGuests),
  size: r.size,
  bed: r.bed,
  image: r.image,
  amenities: r.amenities.join(", "),
});

function Rooms() {
  const { rooms } = useStore();
  // editing: null = closed, "" = new room, otherwise the slug being edited
  const [editing, setEditing] = useState<string | null>(null);

  if (editing !== null) {
    const existing = rooms.find((r) => r.slug === editing);
    return <RoomEditor existing={existing} onDone={() => setEditing(null)} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl">Rooms</h2>
        <div className="flex gap-3">
          <button
            className={btnGhost}
            onClick={() => {
              if (window.confirm("Reset all rooms and bookings to the original demo data?")) resetAll();
            }}
          >
            Reset data
          </button>
          <button className={btnPrimary} onClick={() => setEditing("")}>
            Add room
          </button>
        </div>
      </div>
      {rooms.length === 0 ? (
        <p className="border bg-card p-8 text-center text-sm text-muted-foreground">No rooms yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rooms.map((r) => (
            <div key={r.slug} className="flex gap-4 border bg-card p-4">
              <img src={r.image} alt={r.name} className="h-24 w-32 shrink-0 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-xl">{r.name}</p>
                <p className="text-sm text-muted-foreground">
                  {money(r.pricePerNight)} / night · up to {r.maxGuests} guests
                </p>
                <div className="mt-3 flex gap-2">
                  <button className={btnGhost} onClick={() => setEditing(r.slug)}>
                    Edit
                  </button>
                  <button
                    className={btnDanger}
                    onClick={() => {
                      if (window.confirm(`Delete ${r.name}?`)) deleteRoom(r.slug);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RoomEditor({ existing, onDone }: { existing: Room | undefined; onDone: () => void }) {
  const { rooms } = useStore();
  const [f, setF] = useState<RoomForm>(existing ? toForm(existing) : emptyForm);
  const [error, setError] = useState("");
  const set = (k: keyof RoomForm) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const price = Number(f.pricePerNight);
    const guests = Number(f.maxGuests);
    if (f.name.trim().length < 2) return setError("Enter a room name.");
    if (!Number.isFinite(price) || price <= 0) return setError("Enter a valid nightly price.");
    if (!Number.isInteger(guests) || guests < 1) return setError("Max guests must be at least 1.");

    const slug = existing?.slug ?? slugify(f.name);
    if (!slug) return setError("Room name must contain letters or numbers.");
    if (!existing && rooms.some((r) => r.slug === slug)) return setError("A room with this name already exists.");

    const fallbackImage = rooms[0]?.image ?? "";
    const room: Room = {
      slug,
      name: f.name.trim(),
      tagline: f.tagline.trim(),
      description: f.description.trim(),
      pricePerNight: price,
      maxGuests: guests,
      size: f.size.trim(),
      bed: f.bed.trim(),
      image: f.image.trim() || fallbackImage,
      amenities: f.amenities
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean),
    };
    saveRoom(room, existing?.slug);
    onDone();
  };

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-4 border bg-card p-6">
      <h2 className="text-3xl">{existing ? "Edit room" : "Add room"}</h2>
      <label className="block text-sm">
        Name
        <input className={input} value={f.name} onChange={set("name")} />
      </label>
      <label className="block text-sm">
        Tagline
        <input className={input} value={f.tagline} onChange={set("tagline")} />
      </label>
      <label className="block text-sm">
        Description
        <textarea className={input} rows={4} value={f.description} onChange={set("description")} />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label className="block text-sm">
          Price per night (USD)
          <input className={input} type="number" min={1} value={f.pricePerNight} onChange={set("pricePerNight")} />
        </label>
        <label className="block text-sm">
          Max guests
          <input className={input} type="number" min={1} value={f.maxGuests} onChange={set("maxGuests")} />
        </label>
        <label className="block text-sm">
          Size
          <input className={input} placeholder="42 m²" value={f.size} onChange={set("size")} />
        </label>
        <label className="block text-sm">
          Bed
          <input className={input} placeholder="1 King" value={f.bed} onChange={set("bed")} />
        </label>
      </div>
      <label className="block text-sm">
        Image URL (leave blank to use the default photo)
        <input className={input} value={f.image} onChange={set("image")} />
      </label>
      <label className="block text-sm">
        Amenities (comma separated)
        <input className={input} value={f.amenities} onChange={set("amenities")} />
      </label>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex gap-3">
        <button className={btnPrimary}>Save room</button>
        <button type="button" className={btnGhost} onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}
