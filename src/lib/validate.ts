export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isStrongPassword = (v: string) =>
  v.length >= 8 && /[a-z]/i.test(v) && /\d/.test(v) && /[^a-z0-9]/i.test(v);
export const phoneDigits = (v: string) => v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
export const isPhone = (v: string) => /^[6-9]\d{9}$/.test(phoneDigits(v));
export const formatPhone = (v: string) => {
  const d = phoneDigits(v);
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
};
export const isUsername = (v: string) => /^[a-z0-9][a-z0-9._]{2,29}$/.test(v);
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
