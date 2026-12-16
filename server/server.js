import express from "express";
import cors from "cors";
import pool from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import glucoseRoutes from "./routes/glucoseRoutes.js";
import reportsRoutes from "./routes/reportsRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/readings", glucoseRoutes);
app.use("/api/reports", reportsRoutes);

app.get("/", (req, res) => {
    res.json({ message: "Sweety API is running!" });
});

app.get("/api/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.status(200).json({
            success: true,
            message: "PostgreSQL connected successfully.",
            time: result.rows[0].now
        });
    } catch (error) {
        console.error("Database error:", error.message);
        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
    console.warn("JWT_SECRET is missing. Copy server/.env.example to server/.env.");
}

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
