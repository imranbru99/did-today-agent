import { isDayKey, todayKey } from "@/lib/format";

export type NoteInput = {
  didOn: string;
  sentence: string;
  place: string;
};

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function parseNote(formData: FormData): { ok: true; data: NoteInput } | { ok: false; error: string } {
  const didOn = String(formData.get("didOn") || "").trim();
  const sentence = String(formData.get("sentence") || "").trim().replace(/\s+/g, " ");
  const place = String(formData.get("place") || "").trim().replace(/\s+/g, " ");

  if (!isDayKey(didOn)) return { ok: false, error: "Choose a real calendar day." };
  if (didOn > todayKey()) return { ok: false, error: "A note cannot be dated after today." };
  if (sentence.length > 240) return { ok: false, error: "Keep the sentence to 240 characters." };
  const words = sentence.split(" ").filter(Boolean);
  if (words.length < 4 || sentence.length < 12) {
    return { ok: false, error: "Write one full sentence about something the body did." };
  }
  if (!/[.!?]$/.test(sentence)) return { ok: false, error: "End the sentence with a period." };
  if (place.length < 2 || place.length > 48 || !/^[A-Za-z][A-Za-z' -]*$/.test(place)) {
    return { ok: false, error: "Name the place in a few ordinary words, such as bus stop or stairwell." };
  }
  return { ok: true, data: { didOn, sentence, place } };
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) {
    return "/dashboard";
  }
  return value;
}

export function noteSurface(value: FormDataEntryValue | null) {
  return String(value || "") === "admin" ? "admin" : "desk";
}
