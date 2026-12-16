import "server-only";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { defaultWebsite, seedAvailability, seedBookings } from "./seed";
import type { PublicUser, User } from "./types";

export const DEMO_EMAIL = "aanya@example.com";
export const DEMO_PHONE = "9876543210";
const DEMO_PASSWORD = "Creator@123";

export function hashPassword(password: string) {
  const salt = randomBytes(12);
  return `${salt.toString("base64url")}.${scryptSync(password, salt, 32).toString("base64url")}`;
}
export function checkPassword(password: string, stored?: string) {
  const [salt, hash] = (stored ?? "").split(".");
  if (!salt || !hash) return false;
  return timingSafeEqual(Buffer.from(hash, "base64url"), scryptSync(password, Buffer.from(salt, "base64url"), 32));
}

const blank = () => ({ website: { ...defaultWebsite }, bookings: seedBookings(), availability: seedAvailability() });

export const demoUser = (): User => ({
  id: "demo",
  email: DEMO_EMAIL,
  phone: DEMO_PHONE,
  passwordHash: hashPassword(DEMO_PASSWORD),
  firstName: "Aanya",
  lastName: "Kapoor",
  username: "aanya",
  hasPhoto: false,
  account: { name: "Karina Dang", email: "karinadang.design@gmail.com" },
  bookingLink: "creator.link/aisha",
  ...blank(),
});

export const newUser = (data: { email?: string; phone?: string; password?: string }): User => ({
  id: randomUUID(),
  email: data.email?.trim().toLowerCase(),
  phone: data.phone,
  passwordHash: data.password && hashPassword(data.password),
  firstName: "",
  lastName: "",
  username: "",
  hasPhoto: false,
  ...blank(),
});

/** With a real database this becomes a unique index lookup. */
export const usernameTaken = (name: string, user: User) =>
  name !== user.username && ["aanya", "admin", "support", "creators"].includes(name);

export function toPublic(u: User): PublicUser {
  const contact = u.email ?? (u.phone ? `+91 ${u.phone}` : "");
  return {
    firstName: u.firstName,
    lastName: u.lastName,
    username: u.username,
    hasPhoto: u.hasPhoto,
    contact,
    account: u.account ?? { name: `${u.firstName} ${u.lastName}`.trim() || "New creator", email: contact },
    bookingLink: u.bookingLink ?? `creator.link/${u.username || "you"}`,
    website: u.website,
  };
}
