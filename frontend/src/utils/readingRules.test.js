import test from "node:test";
import assert from "node:assert/strict";
import { duplicateSlotMessage, readingError } from "./readingRules.js";

const today = "2026-10-15";
const base = {
  reading_date: "2026-10-15",
  time_slot: "After lunch",
  glucose_value: "110",
};

test("shows the required validation messages", () => {
  assert.equal(
    readingError({ ...base, glucose_value: "" }, { today }),
    "Please enter a glucose value."
  );
  assert.equal(
    readingError({ ...base, glucose_value: "39" }, { today }),
    "Value must be between 40 and 600 mg/dl."
  );
  assert.equal(
    readingError({ ...base, glucose_value: "110.5" }, { today }),
    "Value must be between 40 and 600 mg/dl."
  );
  assert.equal(
    readingError({ ...base, reading_date: "2026-10-16" }, { today }),
    "Date cannot be in the future."
  );
  assert.equal(readingError(base, { today }), "");
});

test("blocks a second reading in the same slot and a fifth reading", () => {
  const readings = [
    { id: 1, reading_date: "2026-10-15", time_slot: "After lunch" },
  ];

  assert.equal(
    readingError(base, { readings, today }),
    duplicateSlotMessage("After lunch")
  );
  assert.equal(
    duplicateSlotMessage("After lunch"),
    "You already have an After lunch reading for this date."
  );

  const fullDay = [
    "Morning",
    "After breakfast",
    "After lunch",
    "After dinner",
  ].map((time_slot, index) => ({
    id: index + 1,
    reading_date: "2026-10-15",
    time_slot,
  }));

  assert.equal(
    readingError(base, { readings: fullDay, today }),
    "You can add only 4 readings per day."
  );
});

test("editing a reading does not treat that row as a duplicate", () => {
  const readings = [
    { id: 7, reading_date: "2026-10-15", time_slot: "After lunch" },
  ];

  assert.equal(readingError(base, { readings, editingId: 7, today }), "");
});
