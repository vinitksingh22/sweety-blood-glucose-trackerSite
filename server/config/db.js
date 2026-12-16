import path from "path";
import { fileURLToPath } from "url";
import pg from "pg";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, "../.env") });

const { Pool, types } = pg;

// Keep DATE columns as YYYY-MM-DD strings so time zones cannot shift the day.
types.setTypeParser(1082, (value) => value);

const timezone = process.env.DB_TIMEZONE;

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT),
    options: timezone ? `-c TimeZone=${timezone}` : undefined
});

export default pool;