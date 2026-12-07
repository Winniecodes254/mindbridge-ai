const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");

const router = express.Router();

// USER REGISTRATION
router.post("/register", async (req, res) => {
    try {
        const { fullName, email, phone, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                message: "Full name, email and password are required."
            });
        }

        if (password.length < 10) {
            return res.status(400).json({
                message: "Password must contain at least 10 characters."
            });
        }

        const cleanName = fullName.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (cleanName.length < 2 || cleanName.length > 120) {
            return res.status(400).json({
                message: "Please enter a valid full name."
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        const [existing] = await pool.execute(
            "SELECT account_id FROM accounts WHERE email = ?",
            [cleanEmail]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await pool.execute(
            `INSERT INTO accounts
            (full_name, email, phone, password_hash, role)
            VALUES (?, ?, ?, ?, 'user')`,
            [
                cleanName,
                cleanEmail,
                phone ? phone.trim() : null,
                passwordHash
            ]
        );

        res.status(201).json({
            message: "Your MindBridge account has been created successfully! 💜"
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        res.status(500).json({
            message: "Unable to create your account right now."
        });
    }
});


// USER LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const [accounts] = await pool.execute(
            "SELECT * FROM accounts WHERE email = ?",
            [cleanEmail]
        );

        if (accounts.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const account = accounts[0];

        const passwordMatches = await bcrypt.compare(
            password,
            account.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        if (account.account_status !== "active") {
            return res.status(403).json({
                message: "Your account is not currently active. Please contact support."
            });
        }

        if (account.role === "medic" && !account.medic_verified) {
            return res.status(403).json({
                message: "Your professional account requires verification."
            });
        }

        const token = jwt.sign(
            {
                accountId: account.account_id,
                role: account.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.json({
            message: "Login successful! 💜",
            token,
            user: {
                id: account.account_id,
                fullName: account.full_name,
                email: account.email,
                role: account.role
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        res.status(500).json({
            message: "Unable to log in right now."
        });
    }
});

module.exports = router;