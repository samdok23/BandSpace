const express = require("express");
const router = express.Router();

const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// Check if the logged-in user is an admin
function verifyAdmin(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            message: "Admin access required."
        });
    }

    next();
}

// GET: View all studios (public)
router.get("/", async(req, res) => {
    try {
        const [studios] = await db.query(`
            SELECT
                s.id,
                s.name,
                s.description,
                s.capacity,
                s.hourly_rate,
                s.operating_hours,
                s.status,
                GROUP_CONCAT(
                    CONCAT(e.name, ' (x', se.quantity, ')')
                    SEPARATOR ', '
                ) AS equipment
            FROM studios s
            LEFT JOIN studio_equipment se
                ON s.id = se.studio_id
            LEFT JOIN equipment e
                ON se.equipment_id = e.id
            GROUP BY s.id
            ORDER BY s.id ASC
        `);

        res.json(studios);
    } catch (error) {
        console.error("Error fetching studios:", error.message);

        res.status(500).json({
            message: "Failed to fetch studios."
        });
    }
});

// POST: Admin adds a new studio
router.post("/", verifyToken, verifyAdmin, async(req, res) => {
    try {
        const {
            name,
            description,
            capacity,
            hourly_rate,
            operating_hours,
            status
        } = req.body;

        if (!name ||
            !description ||
            !capacity ||
            !hourly_rate ||
            !operating_hours ||
            !status
        ) {
            return res.status(400).json({
                message: "Please complete all studio details."
            });
        }

        if (!Number.isInteger(Number(capacity)) ||
            Number(capacity) <= 0 ||
            !Number.isFinite(Number(hourly_rate)) ||
            Number(hourly_rate) <= 0
        ) {
            return res.status(400).json({
                message: "Capacity and hourly rate must be valid positive numbers."
            });
        }

        if (!["available", "unavailable"].includes(status)) {
            return res.status(400).json({
                message: "Invalid studio status."
            });
        }

        const [result] = await db.query(
            `INSERT INTO studios
            (name, description, capacity, hourly_rate, operating_hours, status)
            VALUES (?, ?, ?, ?, ?, ?)`, [
                name.trim(),
                description.trim(),
                Number(capacity),
                Number(hourly_rate),
                operating_hours.trim(),
                status
            ]
        );

        res.status(201).json({
            message: "Studio added successfully!",
            studioId: result.insertId
        });

    } catch (error) {
        console.error("Error adding studio:", error.message);

        res.status(500).json({
            message: "Failed to add studio."
        });
    }
});

// PUT: Admin updates a studio
router.put("/:id", verifyToken, verifyAdmin, async(req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            description,
            capacity,
            hourly_rate,
            operating_hours,
            status
        } = req.body;

        if (!name ||
            !description ||
            !capacity ||
            !hourly_rate ||
            !operating_hours ||
            !status
        ) {
            return res.status(400).json({
                message: "Please complete all studio details."
            });
        }

        if (!Number.isInteger(Number(capacity)) ||
            Number(capacity) <= 0 ||
            !Number.isFinite(Number(hourly_rate)) ||
            Number(hourly_rate) <= 0
        ) {
            return res.status(400).json({
                message: "Capacity and hourly rate must be valid positive numbers."
            });
        }

        if (!["available", "unavailable"].includes(status)) {
            return res.status(400).json({
                message: "Invalid studio status."
            });
        }

        const [result] = await db.query(
            `UPDATE studios
            SET name = ?,
                description = ?,
                capacity = ?,
                hourly_rate = ?,
                operating_hours = ?,
                status = ?
            WHERE id = ?`, [
                name.trim(),
                description.trim(),
                Number(capacity),
                Number(hourly_rate),
                operating_hours.trim(),
                status,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Studio not found."
            });
        }

        res.json({
            message: "Studio updated successfully!"
        });

    } catch (error) {
        console.error("Error updating studio:", error.message);

        res.status(500).json({
            message: "Failed to update studio."
        });
    }
});

// DELETE: Admin deletes a studio
router.delete("/:id", verifyToken, verifyAdmin, async(req, res) => {
    try {
        const { id } = req.params;

        const [existing] = await db.query(
            "SELECT id FROM studios WHERE id = ?", [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                message: "Studio not found."
            });
        }

        const [reservations] = await db.query(
            "SELECT id FROM reservations WHERE studio_id = ? LIMIT 1", [id]
        );

        if (reservations.length > 0) {
            return res.status(409).json({
                message: "This studio has reservation records and cannot be deleted. You can mark it as unavailable instead."
            });
        }

        await db.query(
            "DELETE FROM studio_equipment WHERE studio_id = ?", [id]
        );

        await db.query(
            "DELETE FROM studios WHERE id = ?", [id]
        );

        res.json({
            message: "Studio deleted successfully!"
        });

    } catch (error) {
        console.error("Error deleting studio:", error.message);

        res.status(500).json({
            message: "Failed to delete studio."
        });
    }
});

module.exports = router;