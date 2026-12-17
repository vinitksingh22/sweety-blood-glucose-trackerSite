import pool from "../config/db.js";
import { isISODate, localISODate, reportPeriods } from "../utils/dates.js";

const getStats = async (userId, startDate, endExclusive) => {
    const result = await pool.query(
        `SELECT
            MAX(glucose_value) AS highest,
            MIN(glucose_value) AS lowest,
            ROUND(AVG(glucose_value), 1) AS average,
            COUNT(*)::int AS total_readings
         FROM glucose_readings
         WHERE user_id = $1
           AND reading_date >= $2
           AND reading_date < $3`,
        [userId, startDate, endExclusive]
    );

    const stats = result.rows[0];

    return {
        highest: stats.highest === null ? null : Number(stats.highest),
        lowest: stats.lowest === null ? null : Number(stats.lowest),
        average: stats.average === null ? null : Number(stats.average),
        totalReadings: stats.total_readings
    };
};

const listReadings = async (userId, startDate, endExclusive) => {
    const result = await pool.query(
        `SELECT id, reading_date, time_slot, glucose_value
         FROM glucose_readings
         WHERE user_id = $1
           AND reading_date >= $2
           AND reading_date < $3
         ORDER BY reading_date ASC,
            CASE time_slot
                WHEN 'Morning' THEN 1
                WHEN 'After breakfast' THEN 2
                WHEN 'After lunch' THEN 3
                WHEN 'After dinner' THEN 4
                ELSE 5
            END`,
        [userId, startDate, endExclusive]
    );

    return result.rows.map((row) => ({
        ...row,
        glucose_value: Number(row.glucose_value)
    }));
};

export const getReports = async (req, res) => {
    try {
        const selectedDate = req.query.date || localISODate();

        if (!isISODate(selectedDate)) {
            return res.status(400).json({
                message: "Please provide a valid date."
            });
        }

        if (selectedDate > localISODate()) {
            return res.status(400).json({
                message: "Date cannot be in the future."
            });
        }

        const periods = reportPeriods(selectedDate);
        const userId = req.user.id;

        const [daily, monthToDate, monthly, monthReadings] = await Promise.all([
            getStats(userId, periods.daily.startDate, periods.daily.rangeEndExclusive),
            getStats(
                userId,
                periods.monthToDate.startDate,
                periods.monthToDate.rangeEndExclusive
            ),
            getStats(
                userId,
                periods.monthly.startDate,
                periods.monthly.rangeEndExclusive
            ),
            listReadings(
                userId,
                periods.monthToDate.startDate,
                periods.monthToDate.rangeEndExclusive
            )
        ]);

        const dailyReadings = monthReadings.filter(
            (row) => row.reading_date === selectedDate
        );

        res.status(200).json({
            selectedDate,
            daily: {
                date: periods.daily.startDate,
                ...daily,
                readings: dailyReadings
            },
            monthToDate: {
                startDate: periods.monthToDate.startDate,
                endDate: periods.monthToDate.endDate,
                ...monthToDate,
                readings: monthReadings
            },
            monthly: {
                startDate: periods.monthly.startDate,
                endDate: periods.monthly.endDate,
                ...monthly
            }
        });
    } catch (error) {
        console.error("Reports error:", error.message);
        res.status(500).json({
            message: "Unable to generate reports."
        });
    }
};
