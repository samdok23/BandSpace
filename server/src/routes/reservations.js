const express = require("express");
const router = express.Router();

const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// ==========================================
// GET: Customer views their own reservations
// ==========================================

router.get("/", verifyToken, async(req, res) => {
    try {
        const [reservations] = await db.query(
            `SELECT
                r.id,
                r.studio_id,
                s.name AS studio_name,
                r.reservation_date,
                r.start_time,
                r.end_time,
                r.total_price,
                r.status,
                r.created_at
            FROM reservations r
            INNER JOIN studios s
                ON r.studio_id = s.id
            WHERE r.user_id = ?
            ORDER BY r.created_at DESC`, [req.user.id]
        );

        res.json(reservations);

    } catch (error) {
        console.error("Error fetching reservations:", error.message);

        res.status(500).json({
            message: "Failed to fetch reservations."
        });
    }
});

// ==========================================
// GET: Admin views all customer reservations
// ==========================================

router.get("/admin/all", verifyToken, async(req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admin only."
            });
        }

        const [reservations] = await db.query(
            `SELECT
                r.id,
                u.name AS customer_name,
                u.email AS customer_email,
                s.name AS studio_name,
                r.reservation_date,
                r.start_time,
                r.end_time,
                r.total_price,
                r.status,
                r.created_at
            FROM reservations r
            INNER JOIN users u
                ON r.user_id = u.id
            INNER JOIN studios s
                ON r.studio_id = s.id
            ORDER BY r.created_at DESC`
        );

        res.json(reservations);

    } catch (error) {
        console.error("Admin reservation error:", error.message);

        res.status(500).json({
            message: "Failed to load all reservations."
        });
    }
});

// ==========================================
// POST: Create a new reservation
// ==========================================

router.post("/", verifyToken, async(req, res) => {
    try {
        const {
            studio_id,
            reservation_date,
            start_time,
            end_time
        } = req.body;

        if (!studio_id || !reservation_date || !start_time || !end_time) {
            return res.status(400).json({
                message: "Please complete all reservation details."
            });
        }

        const start = start_time.split(":").map(Number);
        const end = end_time.split(":").map(Number);

        if (
            start.length < 2 ||
            end.length < 2 ||
            !Number.isInteger(start[0]) ||
            !Number.isInteger(start[1]) ||
            !Number.isInteger(end[0]) ||
            !Number.isInteger(end[1])
        ) {
            return res.status(400).json({
                message: "Invalid reservation time."
            });
        }

        const startMinutes = start[0] * 60 + start[1];
        const endMinutes = end[0] * 60 + end[1];

        if (
            start[0] < 0 || start[0] > 23 ||
            end[0] < 0 || end[0] > 24 ||
            start[1] < 0 || start[1] > 59 ||
            end[1] < 0 || end[1] > 59 ||
            endMinutes > 1440 ||
            endMinutes <= startMinutes
        ) {
            return res.status(400).json({
                message: "Please provide a valid start and end time."
            });
        }

        // Check selected studio
        const [studios] = await db.query(
            "SELECT * FROM studios WHERE id = ?", [studio_id]
        );

        if (studios.length === 0) {
            return res.status(404).json({
                message: "Studio not found."
            });
        }

        const studio = studios[0];

        if (studio.status !== "available") {
            return res.status(400).json({
                message: "This studio is currently unavailable."
            });
        }

        // Check overlapping reservations
        const [existingReservations] = await db.query(
            `SELECT id FROM reservations
             WHERE studio_id = ?
             AND reservation_date = ?
             AND status IN ('pending', 'approved')
             AND start_time < ?
             AND end_time > ?`, [studio_id, reservation_date, end_time, start_time]
        );

        if (existingReservations.length > 0) {
            return res.status(409).json({
                message: "This studio is already reserved during that time."
            });
        }

        // Calculate rental price
        const duration = (endMinutes - startMinutes) / 60;
        const totalPrice = Number(studio.hourly_rate) * duration;

        // Save reservation
        const [result] = await db.query(
            `INSERT INTO reservations
            (
                user_id,
                studio_id,
                reservation_date,
                start_time,
                end_time,
                total_price,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, 'pending')`, [
                req.user.id,
                studio_id,
                reservation_date,
                start_time,
                end_time,
                totalPrice
            ]
        );

        res.status(201).json({
            message: "Reservation submitted successfully!",
            reservationId: result.insertId,
            totalPrice: totalPrice.toFixed(2),
            status: "pending"
        });

    } catch (error) {
        console.error("Reservation error:", error.message);

        res.status(500).json({
            message: "Failed to create reservation."
        });
    }
});

// ==========================================
// PUT: Admin approves or rejects reservation
// ==========================================

router.put("/:id/status", verifyToken, async(req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admin only."
            });
        }

        const { id } = req.params;
        const { status } = req.body;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid reservation status."
            });
        }

        const [reservations] = await db.query(
            "SELECT id, status FROM reservations WHERE id = ?", [id]
        );

        if (reservations.length === 0) {
            return res.status(404).json({
                message: "Reservation not found."
            });
        }

        if (reservations[0].status !== "pending") {
            return res.status(400).json({
                message: "Only pending reservations can be updated."
            });
        }

        await db.query(
            "UPDATE reservations SET status = ? WHERE id = ?", [status, id]
        );

        res.json({
            message: `Reservation ${status} successfully!`,
            status
        });

    } catch (error) {
        console.error("Update reservation error:", error.message);

        res.status(500).json({
            message: "Failed to update reservation."
        });
    }
});

// ==========================================
// PUT: Customer cancels their own reservation
// ==========================================

router.put("/:id/cancel", verifyToken, async(req, res) => {
    try {
        const { id } = req.params;

        const [reservations] = await db.query(
            `SELECT id, status
             FROM reservations
             WHERE id = ? AND user_id = ?`, [id, req.user.id]
        );

        if (reservations.length === 0) {
            return res.status(404).json({
                message: "Reservation not found."
            });
        }

        if (reservations[0].status !== "pending") {
            return res.status(400).json({
                message: "Only pending reservations can be cancelled."
            });
        }

        await db.query(
            `UPDATE reservations
             SET status = 'cancelled'
             WHERE id = ? AND user_id = ?`, [id, req.user.id]
        );

        res.json({
            message: "Reservation cancelled successfully!",
            status: "cancelled"
        });

    } catch (error) {
        console.error("Cancel reservation error:", error.message);

        res.status(500).json({
            message: "Failed to cancel reservation."
        });
    }
});

module.exports = router;