"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "@phosphor-icons/react";
import { api, ApiError, message } from "@/lib/client";
import { savePhoto, usePhoto } from "@/lib/photo";
import { MAX_PHOTO_BYTES } from "@/lib/validate";
import type { PublicUser } from "@/lib/types";
import Landing from "@/components/auth/Landing";
import { ErrorText, Submit, TextInput } from "@/components/ui/Form";
import CropModal from "./CropModal";
import s from "./profile.module.css";

export interface ProfilePreset { filled?: boolean; photo?: string; photoError?: string; taken?: string[]; crop?: string; failed?: boolean }

const Person = () => (
  <svg width="32" height="38" viewBox="0 0 32 38" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round" aria-hidden>
    <circle cx="16" cy="9.6" r="7.6" />
    <path d="M2.2 33.2v-2.4c0-4.6 3.4-8 8-8h11.6c4.6 0 8 3.4 8 8v2.4c0 1.7-1.1 2.8-2.8 2.8H5c-1.7 0-2.8-1.1-2.8-2.8z" />
  </svg>
);

export default function ProfileForm({ user, preset = {} }: { user: PublicUser; preset?: ProfilePreset }) {
  const router = useRouter();
  const stored = usePhoto();
  const file = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState(preset.photo);
  const [first, setFirst] = useState(preset.filled ? "Aanya" : user.firstName);
  const [last, setLast] = useState(preset.filled ? "Kapoor" : user.lastName);
  const [username, setUsername] = useState(preset.filled ? "aanya" : user.username);
  const [photoError, setPhotoError] = useState(preset.photoError ?? "");
  const [error, setError] = useState(preset.taken ? "This username is already taken." : "");
  const [tries, setTries] = useState(preset.taken ?? []);
  const [source, setSource] = useState(preset.crop);
  const [busy, setBusy] = useState(false);

  const picture = photo ?? (user.hasPhoto && !preset.filled ? stored : null);
  const ready = first.trim() && last.trim() && username.trim();

  function pick(f?: File) {
    if (!f) return;
    if (!["image/png", "image/jpeg"].includes(f.type)) return setPhotoError("Please use a PNG or JPG.");
    if (f.size > MAX_PHOTO_BYTES) return setPhotoError("This file is too large. Please use a PNG or JPG under 5MB.");
    setPhotoError("");
    setSource(URL.createObjectURL(f));
  }
  function closeCrop() {
    if (source?.startsWith("blob:")) URL.revokeObjectURL(source);
    setSource(undefined);
    if (file.current) file.current.value = "";
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!picture) return setPhotoError("A profile photo is required");
    setBusy(true);
    setError("");
    setTries([]);
    try {
      await api("profile", "PUT", { firstName: first, lastName: last, username });
      router.push("/onboarding/website");
    } catch (err) {
      const data = err instanceof ApiError ? err.data : {};
      if (data.field === "photo") setPhotoError(message(err));
      else setError(message(err));
      setTries((data.suggestions as string[]) ?? []);
      setBusy(false);
    }
  }
  const changeName = (v: string) => { setUsername(v.toLowerCase().replace(/[^a-z0-9._]/g, "")); setError(""); setTries([]); };

  return (
    <>
      <Landing blur="strong" />
      <div className={s.wrap}>
        <form className={s.card} onSubmit={submit} noValidate>
          <h1>Complete your profile</h1>
          <p className={s.sub}>This is how fans will see you.</p>

          <div className={s.photo}>
            <button type="button" className={`${s.avatar} ${photoError ? s.bad : ""} ${picture ? s.has : ""}`} onClick={() => file.current?.click()}
              aria-label={picture ? "Replace profile photo" : "Add a profile photo"}>
              {/* A data URL from the cropper, so next/image has nothing to optimise */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {picture ? <img src={picture} alt="" width={86} height={86} /> : <><Person /><span><Plus size={11} weight="bold" /></span></>}
            </button>
            {picture && <button type="button" className={s.replace} onClick={() => file.current?.click()}>Replace Photo</button>}
            <input ref={file} type="file" accept="image/png,image/jpeg" hidden onChange={(e) => pick(e.target.files?.[0])} />
          </div>
          {photoError && <div className={s.photoError}><ErrorText red={photoError.startsWith("A profile")}>{photoError}</ErrorText></div>}

          <div className={s.names}>
            <label>First Name<TextInput value={first} onChange={setFirst} placeholder="First name" autoComplete="given-name" /></label>
            <label>Last Name<TextInput value={last} onChange={setLast} placeholder="Last name" autoComplete="family-name" /></label>
          </div>
          <div className={s.username}>
            <label>Username<TextInput value={username} onChange={changeName} placeholder="Choose a username" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={30} invalid={!!error} /></label>
            {error && <ErrorText>{error}</ErrorText>}
            {tries.length > 0 && (
              <div className={s.tries}>Try:{tries.map((t) => <button type="button" key={t} onClick={() => changeName(t)}>{t}</button>)}</div>
            )}
          </div>
          <p className={s.url}>creators.app/{username || "username"}</p>
          <Submit busy={busy} disabled={!ready} className={photoError ? s.muted : picture ? s.purple : ""}>Continue</Submit>
        </form>
      </div>
      {(source || preset.failed) && (
        <CropModal source={source ?? ""} startFailed={preset.failed} onClose={() => { closeCrop(); if (preset.failed) router.replace("/onboarding/profile"); }}
          onSaved={(p) => { savePhoto(p); setPhoto(p); setPhotoError(""); closeCrop(); }} />
      )}
    </>
  );
}
