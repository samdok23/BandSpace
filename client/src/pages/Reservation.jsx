
import { useEffect, useState } from "react";
import api from "../services/api";

function Reservation() {
    const [studios, setStudios] = useState([]);
    const [formData, setFormData] = useState({
        studio_id: "",
        reservation_date: "",
        start_time: "",
        end_time: ""
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchStudios = async () => {
            try {
                const response = await api.get("/studios");
                setStudios(response.data);
            } catch (err) {
                console.error("Studio loading error:", err);
                setError("Unable to load studios.");
            }
        };

        fetchStudios();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please log in to continue.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/reservations", {
                studio_id: Number(formData.studio_id),
                reservation_date: formData.reservation_date,
                start_time: formData.start_time,
                end_time: formData.end_time
            });

            setMessage(
                `${response.data.message} Total: ₱${response.data.totalPrice}`
            );

            setFormData({
                studio_id: "",
                reservation_date: "",
                start_time: "",
                end_time: ""
            });

        } catch (err) {
            console.error("Reservation error:", err);

            setError(
                err.response?.data?.message ||
                "Reservation failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={containerStyle}>
            <h1>BandSpace</h1>
            <h2>Reserve a Studio</h2>

            <form onSubmit={handleSubmit}>
                <label>Select Studio</label>

                <select
                    name="studio_id"
                    value={formData.studio_id}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                >
                    <option value="">Choose a studio</option>

                    {studios.map((studio) => (
                        <option key={studio.id} value={studio.id}>
                            {studio.name} - ₱{Number(studio.hourly_rate).toFixed(2)}/hour
                        </option>
                    ))}
                </select>

                <label>Reservation Date</label>

                <input
                    type="date"
                    name="reservation_date"
                    value={formData.reservation_date}
                    onChange={handleChange}
                    min={new Date().toLocaleDateString("en-CA")}
                    required
                    style={inputStyle}
                />

                <label>Start Time</label>

                <input
                    type="time"
                    name="start_time"
                    value={formData.start_time}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                />

                <label>End Time</label>

                <input
                    type="time"
                    name="end_time"
                    value={formData.end_time}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                />

                <button type="submit" disabled={loading} style={buttonStyle}>
                    {loading ? "Submitting..." : "Submit Reservation"}
                </button>
            </form>

            {message && (
                <p style={{ color: "green" }}>{message}</p>
            )}

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}
        </div>
    );
}

const containerStyle = {
    maxWidth: "450px",
    margin: "40px auto",
    padding: "30px",
    border: "1px solid #ddd",
    borderRadius: "10px",
    fontFamily: "Arial, sans-serif"
};

const inputStyle = {
    width: "100%",
    padding: "12px",
    marginTop: "8px",
    marginBottom: "18px",
    boxSizing: "border-box"
};

const buttonStyle = {
    width: "100%",
    padding: "12px",
    backgroundColor: "#166534",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
};

export default Reservation;
