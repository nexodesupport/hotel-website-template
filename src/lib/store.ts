import { useSyncExternalStore } from "react";
import { ROOMS, type Room } from "@/lib/hotel";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type Booking = {
  id: string;
  ref: string;
  roomSlug: string;
  roomName: string;
  guestName: string;
  email: string;
  phone: string;
  notes: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  total: number;
  status: BookingStatus;
  createdAt: string;
};

type State = { rooms: Room[]; bookings: Booking[] };

const KEY = "azure-haven:data:v1";
const SEED: State = { rooms: ROOMS, bookings: [] };

let state: State = SEED;
let loaded = false;
const listeners = new Set<() => void>();

const seedImage = (slug: string) => ROOMS.find((r) => r.slug === slug)?.image ?? ROOMS[0]?.image ?? "";

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<State>;
    const rooms = Array.isArray(parsed.rooms)
      ? parsed.rooms.map((r) => ({ ...r, image: r.image || seedImage(r.slug) }))
      : SEED.rooms;
    const bookings = Array.isArray(parsed.bookings) ? parsed.bookings : [];
    state = { rooms, bookings };
  } catch {
    state = SEED;
  }
}

function commit(next: State) {
  state = next;
  try {
    // Built-in photos are bundled assets, so only custom image URLs are saved.
    const rooms = next.rooms.map((r) => ({
      ...r,
      image: r.image === seedImage(r.slug) ? "" : r.image,
    }));
    window.localStorage.setItem(KEY, JSON.stringify({ rooms, bookings: next.bookings }));
  } catch {
    // storage unavailable or full — changes stay in memory for this session
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  load();
  return state;
}

function getServerSnapshot() {
  return SEED;
}

export function useStore(): State {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const useRooms = () => useStore().rooms;
export const useBookings = () => useStore().bookings;

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function addBooking(input: Omit<Booking, "id" | "ref" | "status" | "createdAt">): Booking {
  load();
  const booking: Booking = {
    ...input,
    id: crypto.randomUUID(),
    ref: "AH-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  commit({ ...state, bookings: [booking, ...state.bookings] });
  return booking;
}

export function setBookingStatus(id: string, status: BookingStatus) {
  load();
  commit({
    ...state,
    bookings: state.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
  });
}

export function deleteBooking(id: string) {
  load();
  commit({ ...state, bookings: state.bookings.filter((b) => b.id !== id) });
}

export function saveRoom(room: Room, originalSlug?: string) {
  load();
  const exists = state.rooms.some((r) => r.slug === (originalSlug ?? room.slug));
  const rooms = exists
    ? state.rooms.map((r) => (r.slug === (originalSlug ?? room.slug) ? room : r))
    : [...state.rooms, room];
  commit({ ...state, rooms });
}

export function deleteRoom(slug: string) {
  load();
  commit({ ...state, rooms: state.rooms.filter((r) => r.slug !== slug) });
}

export function resetAll() {
  load();
  commit(SEED);
}
