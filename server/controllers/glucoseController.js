import pool from "../config/db.js";
import { localISODate } from "../utils/dates.js";
import {
    MAX_READINGS_PER_DAY,
    duplicateSlotMessage,
    validateReadingFields
} from "../utils/validation.js";

function sendValidationError(res, result) {
    return res.status(result.status).json({ message: result.message });
}

function handleWriteError(res, error, timeSlot) {
    if (error.code === "23505") {
        return res.status(409).json({
            message: duplicateSlotMessage(timeSlot)
        });
    }

    if (error.code === "23514") {
        return res.status(400).json({
            message: "Date cannot be in the future."
        });
    }

    return null;
}

export const addReading = async (req, res) => {
    try {
        const { reading_date, time_slot, glucose_value } = req.body;
        const checked = validateReadingFields(
            { reading_date, time_slot, glucose_value },
            localISODate()
        );

        if (!checked.ok) {
            return sendValidationError(res, checked);
        }

        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            await client.query(
                "SELECT id FROM users WHERE id = $1 FOR UPDATE",
                [req.user.id]
            );

            const countResult = await client.query(
                `SELECT COUNT(*)::int AS count
                 FROM glucose_readings
                 WHERE user_id = $1 AND reading_date = $2`,
                [req.user.id, reading_date]
            );

            if (countResult.rows[0].count >= MAX_READINGS_PER_DAY) {
                await client.query("ROLLBACK");
                return res.status(400).json({
                    message: "You can add only 4 readings per day."
                });
            }

            const existing = await client.query(
                `SELECT id FROM glucose_readings
                 WHERE user_id = $1
                   AND reading_date = $2
                   AND time_slot = $3`,
                [req.user.id, reading_date, time_slot]
            );

            if (existing.rows.length > 0) {
                await client.query("ROLLBACK");
                return res.status(409).json({
                    message: duplicateSlotMessage(time_slot)
                });
            }

            const result = await client.query(
                `INSERT INTO glucose_readings
                    (user_id, reading_date, time_slot, glucose_value)
                 VALUES ($1, $2, $3, $4)
                 RETURNING id, user_id, reading_date, time_slot, glucose_value, created_at`,
                [req.user.id, reading_date, time_slot, checked.value]
            );

            await client.query("COMMIT");

            return res.status(201).json({
                message: "Glucose reading added successfully.",
                reading: result.rows[0]
            });
        } catch (error) {
            await client.query("ROLLBACK");
            const handled = handleWriteError(res, error, time_slot);
            if (handled) return handled;
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error("Add reading error:", error.message);
        res.status(500).json({
            message: "Unable to add glucose reading."
        });
    }
};

export const getReadings = async (req, res) => {
    try {
        const paginate = req.query.page !== undefined || req.query.limit !== undefined;
        const orderBy = `ORDER BY reading_date DESC, created_at DESC`;

        if (!paginate) {
            const result = await pool.query(
                `SELECT id, user_id, reading_date, time_slot, glucose_value, created_at
                 FROM glucose_readings
                 WHERE user_id = $1
                 ${orderBy}`,
                [req.user.id]
            );

            return res.status(200).json({ readings: result.rows });
        }

        const parsedPage = Number.parseInt(req.query.page, 10);
        const parsedLimit = Number.parseInt(req.query.limit, 10);
        const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
        const limit = Number.isInteger(parsedLimit) && parsedLimit > 0
            ? Math.min(parsedLimit, 100)
            : 20;
        const offset = (page - 1) * limit;

        const [countResult, result] = await Promise.all([
            pool.query(
                `SELECT COUNT(*)::int AS total
                 FROM glucose_readings
                 WHERE user_id = $1`,
                [req.user.id]
            ),
            pool.query(
                `SELECT id, user_id, reading_date, time_slot, glucose_value, created_at
                 FROM glucose_readings
                 WHERE user_id = $1
                 ${orderBy}
                 LIMIT $2 OFFSET $3`,
                [req.user.id, limit, offset]
            )
        ]);

        const total = countResult.rows[0].total;

        res.status(200).json({
            readings: result.rows,
            page,
            limit,
            total,
            totalPages: Math.max(1, Math.ceil(total / limit))
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Unable to fetch readings."
        });
    }
};

export const updateReading = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(String(id))) {
            return res.status(404).json({ message: "Reading not found." });
        }

        const { reading_date, time_slot, glucose_value } = req.body;
        const checked = validateReadingFields(
            { reading_date, time_slot, glucose_value },
            localISODate()
        );

        if (!checked.ok) {
            return sendValidationError(res, checked);
        }

        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            await client.query(
                "SELECT id FROM users WHERE id = $1 FOR UPDATE",
                [req.user.id]
            );

            const current = await client.query(
                `SELECT id FROM glucose_readings
                 WHERE id = $1 AND user_id = $2
                 FOR UPDATE`,
                [id, req.user.id]
            );

            if (current.rows.length === 0) {
                await client.query("ROLLBACK");
                return res.status(404).json({ message: "Reading not found." });
            }

            const countResult = await client.query(
                `SELECT COUNT(*)::int AS count
                 FROM glucose_readings
                 WHERE user_id = $1
                   AND reading_date = $2
                   AND id <> $3`,
                [req.user.id, reading_date, id]
            );

            if (countResult.rows[0].count >= MAX_READINGS_PER_DAY) {
                await client.query("ROLLBACK");
                return res.status(400).json({
                    message: "You can add only 4 readings per day."
                });
            }

            const existing = await client.query(
                `SELECT id FROM glucose_readings
                 WHERE user_id = $1
                   AND reading_date = $2
                   AND time_slot = $3
                   AND id <> $4`,
                [req.user.id, reading_date, time_slot, id]
            );

            if (existing.rows.length > 0) {
                await client.query("ROLLBACK");
                return res.status(409).json({
                    message: duplicateSlotMessage(time_slot)
                });
            }

            const result = await client.query(
                `UPDATE glucose_readings
                 SET reading_date = $1,
                     time_slot = $2,
                     glucose_value = $3
                 WHERE id = $4 AND user_id = $5
                 RETURNING id, user_id, reading_date, time_slot, glucose_value, created_at`,
                [reading_date, time_slot, checked.value, id, req.user.id]
            );

            await client.query("COMMIT");

            return res.status(200).json({
                message: "Reading updated successfully.",
                reading: result.rows[0]
            });
        } catch (error) {
            await client.query("ROLLBACK");
            const handled = handleWriteError(res, error, time_slot);
            if (handled) return handled;
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Unable to update reading."
        });
    }
};

export const deleteReading = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(String(id))) {
            return res.status(404).json({ message: "Reading not found." });
        }

        const result = await pool.query(
            `DELETE FROM glucose_readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        res.status(200).json({
            message: "Reading deleted successfully."
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Unable to delete reading."
        });
    }
};
