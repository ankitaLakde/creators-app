import { useSyncExternalStore } from "react";

const KEY = "creators_photo";
const EVENT = "creators-photo";

export function savePhoto(dataUrl: string) {
  try {
    localStorage.setItem(KEY, dataUrl);
  } catch {
    // Storage blocked or full: the photo just won't survive a reload
  }
  window.dispatchEvent(new Event(EVENT));
}
export function clearPhoto() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
const subscribe = (fn: () => void) => {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
};
const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
export const usePhoto = () => useSyncExternalStore(subscribe, read, () => null);
