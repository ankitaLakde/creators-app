import type { Availability, Booking, Website } from "./types";

const s = (a: number, b: number) => ({ start: a * 60, end: b * 60 });

export const defaultRules = { breakMinutes: 15, noticeHours: 24, aheadDays: 30 };
export const defaultWebsite: Website = { accent: "purple", font: "geist" };

export const seedAvailability = (): Availability => ({
  timezone: "Asia/Kolkata (IST)",
  days: [
    { enabled: true, slots: [s(10, 13), s(15, 18)] },
    { enabled: true, slots: [s(10, 13), s(14, 18)] },
    { enabled: true, slots: [s(10, 18)] },
    { enabled: true, slots: [s(11, 13), s(14, 18)] },
    { enabled: true, slots: [s(10, 16)] },
    { enabled: true, slots: [s(11, 14)] },
    { enabled: false, slots: [] },
  ],
  unavailable: [{ id: "travel", from: "2026-10-15", to: "2026-10-18", note: "Travelling" }],
  rules: { ...defaultRules },
});

export const seedBookings = (): Booking[] => [
  { id: "priya", name: "Priya Sharma", handle: "@priya.wellness", avatar: "/images/priya.jpg", type: "Video", minutes: 30, price: 1500, start: "2026-10-08T16:00", status: "pending", history: "First-time booking", fanSince: "Aug 2026", expiresAt: "2026-10-06T11:45", competing: 1, message: "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit." },
  { id: "rohan", name: "Rohan Mehta", handle: "@rohan.lifts", avatar: "/images/rohan.jpg", type: "Voice", minutes: 15, price: 800, start: "2026-10-09T11:00", status: "pending", history: "Booked 2 calls before", fanSince: "Mar 2026", expiresAt: "2026-10-07T05:45", message: "Quick fitness Q&A, following up on your last reel." },
  { id: "kabir", name: "Kabir Singh", handle: "@kabir.s", avatar: "/images/kabir.jpg", type: "Video", minutes: 30, price: 1500, start: "2026-10-05T16:00", status: "upcoming" },
  { id: "ananya", name: "Ananya Rao", handle: "@ananya.rao", avatar: "/images/ananya.jpg", type: "Voice", minutes: 15, price: 800, start: "2026-10-07T18:00", status: "upcoming" },
  { id: "meera", name: "Meera Iyer", handle: "@meera.iyer", type: "Video", minutes: 30, price: 1500, start: "2026-10-10T12:00", status: "upcoming" },
  { id: "ananya-2", name: "Ananya Rao", handle: "@ananya.rao", avatar: "/images/ananya.jpg", type: "Voice", minutes: 15, price: 800, start: "2026-10-21T18:00", status: "upcoming" },
  { id: "mamaearth", name: "Mamaearth", handle: "@mamaearth", type: "Video", minutes: 30, price: 1500, start: "2026-10-22T14:00", status: "upcoming" },
];
