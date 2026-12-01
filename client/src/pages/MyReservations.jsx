
import { useEffect, useState } from "react";
import api from "../services/api";

function MyReservations() {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [cancellingId, setCancellingId] = useState(null);

    useEffect(() => {
        fetchReservations();
    }, []);

    const fetchReservations = async () => {
        try {
            const response = await api.get("/reservations");
            setReservations(response.data);
        } catch (err) {
            console.error("Error loading reservations:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load your reservations."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (reservationId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this reservation?"
        );

        if (!confirmed) return;

        setError("");
        setMessage("");
        setCancellingId(reservationId);

        try {
            const response = await api.put(
                `/reservations/${reservationId}/cancel`
            );

            setMessage(
                response.data.message || "Reservation cancelled successfully."
            );

            await fetchReservations();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to cancel this reservation."
            );
        } finally {
            setCancellingId(null);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
            timeZone: "UTC"
        });
    };

    const formatTime = (time) => {
        const [hours, minutes] = String(time).split(":");
        const date = new Date();
        date.setHours(Number(hours), Number(minutes), 0);

        return date.toLocaleTimeString("en-PH", {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getStatusStyle = (status) => {
        const styles = {
            pending: {
                backgroundColor: "#fef3c7",
                color: "#92400e"
            },
            approved: {
                backgroundColor: "#dcfce7",
                color: "#166534"
            },
            rejected: {
                backgroundColor: "#fee2e2",
                color: "#991b1b"
            },
            cancelled: {
                backgroundColor: "#e5e7eb",
                color: "#374151"
            }
        };

        return styles[status] || styles.pending;
    };

    return (
        <div style={containerStyle}>
            <h1>My Reservations</h1>

            <p style={subtitleStyle}>
                View and track your studio bookings.
            </p>

            {loading && <p>Loading your reservations...</p>}

            {error && <p style={{ color: "#f87171" }}>{error}</p>}

            {message && <p style={{ color: "#D1D5DB" }}>{message}</p>}

            {!loading && !error && reservations.length === 0 && (
                <div style={emptyStyle}>
                    <h3>No Reservations Yet</h3>
                    <p>You haven't made any studio reservations.</p>
                </div>
            )}

            {!loading && reservations.length > 0 && (
                <div>
                    {reservations.map((reservation) => (
                        <div key={reservation.id} style={cardStyle}>
                            <div style={headerStyle}>
                                <h3>{reservation.studio_name}</h3>

                                <span
                                    style={{
                                        ...statusStyle,
                                        ...getStatusStyle(reservation.status)
                                    }}
                                >
                                    {reservation.status.toUpperCase()}
                                </span>
                            </div>

                            <p>
                                <strong>Reservation ID:</strong> #{reservation.id}
                            </p>

                            <p>
                                <strong>Date:</strong>{" "}
                                {formatDate(reservation.reservation_date)}
                            </p>

                            <p>
                                <strong>Start Time:</strong>{" "}
                                {formatTime(reservation.start_time)}
                            </p>

                            <p>
                                <strong>End Time:</strong>{" "}
                                {formatTime(reservation.end_time)}
                            </p>

                            <div style={priceStyle}>
                                Total: ₱{Number(reservation.total_price).toFixed(2)}
                            </div>

                            {reservation.status === "pending" && (
                                <button
                                    onClick={() => handleCancel(reservation.id)}
                                    disabled={cancellingId === reservation.id}
                                    style={cancelButtonStyle}
                                >
                                    {cancellingId === reservation.id
                                        ? "Cancelling..."
                                        : "Cancel Reservation"}
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const containerStyle = {
    maxWidth: "750px",
    margin: "40px auto",
    padding: "25px",
    fontFamily: "Arial, sans-serif",
    color: "#FFFFFF"
};

const subtitleStyle = {
    color: "#D1D5DB",
    marginBottom: "25px"
};

const cardStyle = {
    border: "1px solid #263653",
    borderRadius: "10px",
    padding: "20px",
    marginBottom: "20px",
    backgroundColor: "#111C30",
    color: "#FFFFFF"
};

const headerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px"
};

const statusStyle = {
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold"
};

const priceStyle = {
    marginTop: "15px",
    paddingTop: "12px",
    borderTop: "1px solid #263653",
    fontWeight: "bold",
    color: "#FFFFFF",
    fontSize: "18px"
};

const cancelButtonStyle = {
    marginTop: "15px",
    padding: "10px 16px",
    backgroundColor: "#6B7280",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
};

const emptyStyle = {
    textAlign: "center",
    padding: "40px 20px",
    backgroundColor: "#111C30",
    color: "#FFFFFF",
    border: "1px solid #263653",
    borderRadius: "10px"
};

export default MyReservations;
