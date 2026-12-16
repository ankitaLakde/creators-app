import { NextResponse } from "next/server";
import { body, fail, withUser, writeUser } from "@/lib/session";
import { MAX_PHOTO_BYTES } from "@/lib/validate";

/**
 * Validates the cropped square and marks the profile as having a photo. Upload it
 * to S3/Cloudinary here in production; for now the browser keeps the picture.
 */
export const PUT = withUser(async (user, req) => {
  const { photo = "" } = await body<{ photo: string }>(req);
  if (!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(photo)) return fail("Please use a PNG or JPG.");
  if (photo.length * 0.75 > MAX_PHOTO_BYTES) return fail("This file is too large. Please use a PNG or JPG under 5MB.", 413);
  user.hasPhoto = true;
  await writeUser(user);
  return NextResponse.json({ ok: true });
});
