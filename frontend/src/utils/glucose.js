export const SLOT_LABELS = {
  Morning: "Morning (fasting)",
  "After breakfast": "After breakfast",
  "After lunch": "After lunch",
  "After dinner": "After dinner",
};

export function localISODate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function slotLabel(slot) {
  return SLOT_LABELS[slot] || slot;
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return "";
  const [year, month, day] = String(isoDate).slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return String(isoDate);
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatAverage(value) {
  if (value === null || value === undefined || value === "") return "—";
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  return number.toFixed(1);
}

export function toDateInput(value) {
  if (!value) return "";
  if (typeof value === "string") return value.slice(0, 10);

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function glucoseStatus(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "unknown";
  if (number < 70) return "low";
  if (number <= 140) return "in-range";
  return "high";
}

export function formatGlucose(value) {
  if (value === null || value === undefined || value === "") return "—";
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  return Number.isInteger(number) ? String(number) : number.toFixed(1);
}
