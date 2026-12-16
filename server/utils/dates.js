export function localISODate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

export function isISODate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

export function addDays(isoDate, days) {
    const [year, month, day] = isoDate.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}

// Inclusive calendar ranges for the three reports.
// rangeEndExclusive is the SQL upper bound (reading_date < rangeEndExclusive).
export function reportPeriods(selectedDate) {
    const [year, month] = selectedDate.split("-").map(Number);
    const firstOfMonth = `${selectedDate.slice(0, 7)}-01`;
    const firstOfNextMonth = new Date(Date.UTC(year, month, 1))
        .toISOString()
        .slice(0, 10);
    const firstOfPreviousMonth = new Date(Date.UTC(year, month - 2, 1))
        .toISOString()
        .slice(0, 10);

    return {
        daily: {
            startDate: selectedDate,
            endDate: selectedDate,
            rangeEndExclusive: addDays(selectedDate, 1)
        },
        monthToDate: {
            startDate: firstOfMonth,
            endDate: selectedDate,
            rangeEndExclusive: addDays(selectedDate, 1)
        },
        monthly: {
            startDate: firstOfPreviousMonth,
            endDate: addDays(firstOfMonth, -1),
            rangeEndExclusive: firstOfMonth
        },
        firstOfNextMonth
    };
}
