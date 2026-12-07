const express = require("express");
const { pool } = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

// Allowed mood values
const allowedMoods = [
    "Happy",
    "Okay",
    "Neutral",
    "Low",
    "Overwhelmed",
    "Stressed"
];

// SAVE A MOOD CHECK-IN
router.post("/", verifyToken, async (req, res) => {
    try {
        const { mood } = req.body;

        if (!mood || !allowedMoods.includes(mood)) {
            return res.status(400).json({
                message: "Please select a valid mood."
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO mood_entries (account_id, mood)
             VALUES (?, ?)`,
            [req.user.accountId, mood]
        );

        res.status(201).json({
            message: "Your mood check-in was saved successfully! 💜",
            moodId: result.insertId,
            mood
        });

    } catch (error) {
        console.error("Mood saving error:", error.message);

        res.status(500).json({
            message: "Unable to save your mood right now."
        });
    }
});


// GET THE LOGGED-IN USER'S MOOD HISTORY
router.get("/", verifyToken, async (req, res) => {
    try {
        const [moods] = await pool.execute(
            `SELECT mood_id, mood, created_at
             FROM mood_entries
             WHERE account_id = ?
             ORDER BY created_at DESC`,
            [req.user.accountId]
        );

        res.json({
            totalCheckIns: moods.length,
            moods
        });

    } catch (error) {
        console.error("Mood retrieval error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve your mood history."
        });
    }
});

module.exports = router;