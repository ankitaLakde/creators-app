import { NextResponse } from "next/server";
import { toPublic, usernameTaken } from "@/lib/accounts";
import { body, fail, withUser, writeUser } from "@/lib/session";
import type { User } from "@/lib/types";
import { isUsername } from "@/lib/validate";

const suggestions = (name: string, first: string, last: string, user: User) => {
  const f = (first || name).toLowerCase().replace(/[^a-z0-9]/g, "") || name;
  const l = last.toLowerCase().replace(/[^a-z0-9]/g, "");
  return [l ? `${f}.${l}` : `${f}.live`, l ? `${f}_${l[0]}` : `${f}_hq`, `its${f}`, `${f}.official`]
    .filter((s) => isUsername(s) && !usernameTaken(s, user))
    .slice(0, 3);
};

export const GET = withUser((user) => NextResponse.json(toPublic(user)));

export const PUT = withUser(async (user, req) => {
  const b = await body<{ firstName: string; lastName: string; username: string }>(req);
  const firstName = String(b.firstName ?? "").trim().slice(0, 40);
  const lastName = String(b.lastName ?? "").trim().slice(0, 40);
  const username = String(b.username ?? "").trim().toLowerCase();
  if (!firstName || !lastName) return fail("Enter your first and last name.");
  if (!isUsername(username)) return fail("Use 3–30 letters, numbers, dots or underscores.", 400, { field: "username" });
  if (!user.hasPhoto) return fail("A profile photo is required", 400, { field: "photo" });
  if (usernameTaken(username, user))
    return fail("This username is already taken.", 409, { field: "username", suggestions: suggestions(username, firstName, lastName, user) });
  Object.assign(user, { firstName, lastName, username });
  await writeUser(user);
  return NextResponse.json(toPublic(user));
});
