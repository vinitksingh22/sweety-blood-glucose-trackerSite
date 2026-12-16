import express from "express";

import {
    addReading,
    getReadings,
    updateReading,
    deleteReading
} from "../controllers/glucoseController.js";

import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate);

router.post("/", addReading);
router.get("/", getReadings);
router.put("/:id", updateReading);
router.delete("/:id", deleteReading);

export default router;