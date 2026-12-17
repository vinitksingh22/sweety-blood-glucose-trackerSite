import test from "node:test";
import assert from "node:assert/strict";
import {
    duplicateSlotMessage,
    validateReadingFields
} from "./validation.js";
import { isISODate, reportPeriods } from "./dates.js";

const today = "2026-10-15";

function reading(overrides = {}) {
    return {
        reading_date: "2026-10-15",
        time_slot: "After lunch",
        glucose_value: 110,
        ...overrides
    };
}

test("glucose value is required", () => {
    for (const glucose_value of [undefined, null, "", "   "]) {
        const result = validateReadingFields(reading({ glucose_value }), today);
        assert.equal(result.ok, false);
        assert.equal(result.message, "Please enter a glucose value.");
    }
});

test("glucose value must be a whole number from 40 to 600", () => {
    for (const glucose_value of [39, 601, 100.5, "100.5", "abc", "40.0", -5]) {
        const result = validateReadingFields(reading({ glucose_value }), today);
        assert.equal(result.ok, false);
        assert.equal(result.message, "Value must be between 40 and 600 mg/dl.");
    }

    assert.deepEqual(validateReadingFields(reading({ glucose_value: 40 }), today), {
        ok: true,
        value: 40
    });
    assert.deepEqual(validateReadingFields(reading({ glucose_value: "600" }), today), {
        ok: true,
        value: 600
    });
});

test("future dates are rejected", () => {
    const result = validateReadingFields(
        reading({ reading_date: "2026-10-16" }),
        today
    );
    assert.equal(result.message, "Date cannot be in the future.");
});

test("duplicate slot message matches the required wording", () => {
    assert.equal(
        duplicateSlotMessage("After lunch"),
        "You already have an After lunch reading for this date."
    );
    assert.equal(
        duplicateSlotMessage("Morning"),
        "You already have a Morning reading for this date."
    );
});

test("report ranges for 15 Oct 2026", () => {
    const periods = reportPeriods("2026-10-15");

    assert.deepEqual(
        { start: periods.daily.startDate, end: periods.daily.endDate },
        { start: "2026-10-15", end: "2026-10-15" }
    );
    assert.equal(periods.daily.rangeEndExclusive, "2026-10-16");

    assert.deepEqual(
        { start: periods.monthToDate.startDate, end: periods.monthToDate.endDate },
        { start: "2026-10-01", end: "2026-10-15" }
    );

    assert.deepEqual(
        { start: periods.monthly.startDate, end: periods.monthly.endDate },
        { start: "2026-09-01", end: "2026-09-30" }
    );
    assert.equal(periods.monthly.rangeEndExclusive, "2026-10-01");
});

test("previous month crosses the year boundary and leap day", () => {
    const january = reportPeriods("2026-01-15");
    assert.equal(january.monthly.startDate, "2025-12-01");
    assert.equal(january.monthly.endDate, "2025-12-31");

    const marchAfterLeap = reportPeriods("2024-03-01");
    assert.equal(marchAfterLeap.monthly.startDate, "2024-02-01");
    assert.equal(marchAfterLeap.monthly.endDate, "2024-02-29");
});

test("impossible calendar dates are rejected", () => {
    assert.equal(isISODate("2026-02-31"), false);
    assert.equal(isISODate("2026-10-15"), true);

    const result = validateReadingFields(
        reading({ reading_date: "2026-02-31" }),
        today
    );
    assert.equal(result.message, "Please provide a valid date.");
});
