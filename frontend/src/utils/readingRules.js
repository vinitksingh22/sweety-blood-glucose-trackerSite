import { localISODate } from "./glucose.js";

export const TIME_SLOTS = [
  { value: "Morning", label: "Morning (fasting)" },
  { value: "After breakfast", label: "After breakfast" },
  { value: "After lunch", label: "After lunch" },
  { value: "After dinner", label: "After dinner" },
];

export function duplicateSlotMessage(timeSlot) {
  const article = /^[aeiou]/i.test(timeSlot) ? "an" : "a";
  return `You already have ${article} ${timeSlot} reading for this date.`;
}

export function readingError(
  { reading_date, time_slot, glucose_value },
  { readings = [], editingId = null, today = localISODate() } = {}
) {
  const raw =
    glucose_value === undefined || glucose_value === null
      ? ""
      : String(glucose_value).trim();

  if (!raw) {
    return "Please enter a glucose value.";
  }

  if (!/^\d+$/.test(raw)) {
    return "Value must be between 40 and 600 mg/dl.";
  }

  const value = Number(raw);
  if (value < 40 || value > 600) {
    return "Value must be between 40 and 600 mg/dl.";
  }

  if (!reading_date || !time_slot) {
    return "Date and time slot are required.";
  }

  if (reading_date > today) {
    return "Date cannot be in the future.";
  }

  const sameDay = readings.filter((item) => {
    const date = String(item.reading_date).slice(0, 10);
    return date === reading_date && item.id !== editingId;
  });

  if (sameDay.length >= 4) {
    return "You can add only 4 readings per day.";
  }

  if (sameDay.some((item) => item.time_slot === time_slot)) {
    return duplicateSlotMessage(time_slot);
  }

  return "";
}
