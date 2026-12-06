require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const studioRoutes = require("./routes/studios");
const authRoutes = require("./routes/auth");
const reservationRoutes = require("./routes/reservations");

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

// API Routes
app.use("/api/studios", studioRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/reservations", reservationRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("BandSpace API is running!");
});

// Server configuration
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await db.query("SELECT 1");

        console.log("MySQL connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
}

startServer();