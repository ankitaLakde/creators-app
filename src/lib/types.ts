export type CallType = "Video" | "Voice";
export type BookingStatus = "pending" | "upcoming" | "declined" | "cancelled";

export interface Booking {
  id: string;
  name: string;
  handle: string;
  avatar?: string;
  type: CallType;
  minutes: number;
  price: number;
  /** Local wall-clock start, e.g. 2026-10-08T16:00 */
  start: string;
  status: BookingStatus;
  history?: string;
  fanSince?: string;
  message?: string;
  expiresAt?: string;
  competing?: number;
}

/** Minutes from midnight */
export interface Slot { start: number; end: number }
export interface DayHours { enabled: boolean; slots: Slot[] }
export interface UnavailableRange { id: string; from: string; to: string; note: string }
export interface Rules { breakMinutes: number; noticeHours: number; aheadDays: number }
export interface Availability {
  timezone: string;
  days: DayHours[]; // Monday first
  unavailable: UnavailableRange[];
  rules: Rules;
}

export type Accent = "purple" | "charcoal" | "orange" | "red";
export type SiteFont = "geist" | "figtree" | "dm-sans" | "urbanist";
export interface Website { accent: Accent; font: SiteFont }

export interface User {
  id: string;
  email?: string;
  phone?: string;
  passwordHash?: string;
  firstName: string;
  lastName: string;
  username: string;
  /** The picture itself stays in the browser (see lib/photo.ts) */
  hasPhoto: boolean;
  /** Account shown at the foot of the sidebar */
  account?: { name: string; email: string };
  bookingLink?: string;
  website: Website;
  bookings: Booking[];
  availability: Availability;
}

/** What the browser is allowed to see */
export interface PublicUser {
  firstName: string;
  lastName: string;
  username: string;
  hasPhoto: boolean;
  contact: string;
  account: { name: string; email: string };
  bookingLink: string;
  website: Website;
}
