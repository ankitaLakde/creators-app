import { NextResponse } from "next/server";
import { body, fail, withUser, writeUser } from "@/lib/session";
import type { Website } from "@/lib/types";

const ACCENTS = ["purple", "charcoal", "orange", "red"];
const FONTS = ["geist", "figtree", "dm-sans", "urbanist"];

export const PUT = withUser(async (user, req) => {
  const { accent, font } = await body<Website>(req);
  if (!accent || !font || !ACCENTS.includes(accent) || !FONTS.includes(font)) return fail("Pick a colour and a font.");
  user.website = { accent, font };
  await writeUser(user);
  return NextResponse.json(user.website);
});
