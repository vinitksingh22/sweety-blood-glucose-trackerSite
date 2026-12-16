export const TIME_SLOTS = [
    "Morning",
    "After breakfast",
    "After lunch",
    "After dinner"
];

export const MAX_READINGS_PER_DAY = 4;

export function duplicateSlotMessage(timeSlot) {
    const article = /^[aeiou]/i.test(timeSlot) ? "an" : "a";
    return `You already have ${article} ${timeSlot} reading for this date.`;
}

export function validateReadingFields(input, today) {
    const glucose = input?.glucose_value;

    if (glucose === undefined || glucose === null || String(glucose).trim() === "") {
        return {
            ok: false,
            status: 400,
            message: "Please enter a glucose value."
        };
    }

    const raw = typeof glucose === "string" ? glucose.trim() : glucose;
    const isWholeNumber =
        (typeof raw === "number" && Number.isInteger(raw)) ||
        (typeof raw === "string" && /^-?\d+$/.test(raw));
    const value = isWholeNumber ? Number(raw) : Number.NaN;

    if (!Number.isInteger(value) || value < 40 || value > 600) {
        return {
            ok: false,
            status: 400,
            message: "Value must be between 40 and 600 mg/dl."
        };
    }

    const readingDate = input.reading_date;
    const timeSlot = input.time_slot;

    if (!readingDate || !timeSlot) {
        return {
            ok: false,
            status: 400,
            message: "Date and time slot are required."
        };
    }

    if (!TIME_SLOTS.includes(timeSlot)) {
        return {
            ok: false,
            status: 400,
            message: "Invalid time slot."
        };
    }

    if (typeof readingDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(readingDate)) {
        return {
            ok: false,
            status: 400,
            message: "Please provide a valid date."
        };
    }

    const [year, month, day] = readingDate.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    const realDate =
        parsed.getUTCFullYear() === year &&
        parsed.getUTCMonth() === month - 1 &&
        parsed.getUTCDate() === day;

    if (!realDate) {
        return {
            ok: false,
            status: 400,
            message: "Please provide a valid date."
        };
    }

    if (readingDate > today) {
        return {
            ok: false,
            status: 400,
            message: "Date cannot be in the future."
        };
    }

    return { ok: true, value };
}
