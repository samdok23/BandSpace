
import { useEffect, useState } from "react";
import api from "../services/api";
import AdminStudios from "./AdminStudios";

function AdminDashboard() {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [activeTab, setActiveTab] = useState("reservations");

    useEffect(() => {
        fetchReservations();
    }, []);

    const fetchReservations = async () => {
        try {
            const response = await api.get("/reservations/admin/all");
            setReservations(response.data);
            setError("");
        } catch (err) {
            console.error("Admin dashboard error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load reservations."
            );
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        const action = status === "approved" ? "approve" : "reject";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this reservation?`
        );

        if (!confirmed) return;

        setUpdatingId(id);
        setMessage("");
        setError("");

        try {
            const response = await api.put(
                `/reservations/${id}/status`,
                { status }
            );

            setMessage(response.data.message);

            await fetchReservations();

        } catch (err) {
            console.error("Status update error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update reservation."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
            timeZone: "UTC"
        });
    };

    const formatTime = (time) => {
        if (!time) return "N/A";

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
            <h1>Admin Dashboard</h1>

            <p style={{ color: "#D1D5DB" }}>
                Manage studios and monitor customer reservations.
            </p>

            <div style={tabContainerStyle}>
                <button
                    onClick={() => setActiveTab("reservations")}
                    style={{
                        ...tabButtonStyle,
                        ...(activeTab === "reservations"
                            ? activeTabStyle
                            : {})
                    }}
                >
                    Manage Reservations
                </button>

                <button
                    onClick={() => setActiveTab("studios")}
                    style={{
                        ...tabButtonStyle,
                        ...(activeTab === "studios"
                            ? activeTabStyle
                            : {})
                    }}
                >
                    Manage Studios
                </button>
            </div>

            {activeTab === "studios" && (
                <AdminStudios />
            )}

            {activeTab === "reservations" && (
                <>
                    <div style={summaryStyle}>
                        <div style={summaryCardStyle}>
                            <h3>Total Reservations</h3>
                            <h2>{reservations.length}</h2>
                        </div>

                        <div style={summaryCardStyle}>
                            <h3>Pending Reservations</h3>
                            <h2>
                                {reservations.filter(
                                    (r) => r.status === "pending"
                                ).length}
                            </h2>
                        </div>

                        <div style={summaryCardStyle}>
                            <h3>Approved Reservations</h3>
                            <h2>
                                {reservations.filter(
                                    (r) => r.status === "approved"
                                ).length}
                            </h2>
                        </div>
                    </div>

                    <h2>Customer Reservations</h2>

                    {message && (
                        <p style={{ color: "#FFFFFF", fontWeight: "bold" }}>
                            {message}
                        </p>
                    )}

                    {loading && <p>Loading reservations...</p>}

                    {error && (
                        <p style={{ color: "#f87171" }}>{error}</p>
                    )}

                    {!loading && !error && reservations.length === 0 && (
                        <p>No customer reservations found.</p>
                    )}

                    {!loading && reservations.length > 0 && (
                        <div style={tableContainerStyle}>
                            <table style={tableStyle}>
                                <thead>
                                    <tr>
                                        <th style={cellStyle}>ID</th>
                                        <th style={cellStyle}>Customer</th>
                                        <th style={cellStyle}>Email</th>
                                        <th style={cellStyle}>Studio</th>
                                        <th style={cellStyle}>Date</th>
                                        <th style={cellStyle}>Start</th>
                                        <th style={cellStyle}>End</th>
                                        <th style={cellStyle}>Total</th>
                                        <th style={cellStyle}>Status</th>
                                        <th style={cellStyle}>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {reservations.map((reservation) => (
                                        <tr key={reservation.id}>
                                            <td style={cellStyle}>
                                                #{reservation.id}
                                            </td>

                                            <td style={cellStyle}>
                                                {reservation.customer_name}
                                            </td>

                                            <td style={cellStyle}>
                                                {reservation.customer_email}
                                            </td>

                                            <td style={cellStyle}>
                                                {reservation.studio_name}
                                            </td>

                                            <td style={cellStyle}>
                                                {formatDate(reservation.reservation_date)}
                                            </td>

                                            <td style={cellStyle}>
                                                {formatTime(reservation.start_time)}
                                            </td>

                                            <td style={cellStyle}>
                                                {formatTime(reservation.end_time)}
                                            </td>

                                            <td style={cellStyle}>
                                                ₱{Number(reservation.total_price).toFixed(2)}
                                            </td>

                                            <td style={cellStyle}>
                                                <span
                                                    style={{
                                                        ...statusStyle,
                                                        ...getStatusStyle(reservation.status)
                                                    }}
                                                >
                                                    {reservation.status.toUpperCase()}
                                                </span>
                                            </td>

                                            <td style={cellStyle}>
                                                {reservation.status === "pending" ? (
                                                    <div style={actionContainerStyle}>
                                                        <button
                                                            onClick={() =>
                                                                updateStatus(
                                                                    reservation.id,
                                                                    "approved"
                                                                )
                                                            }
                                                            disabled={updatingId === reservation.id}
                                                            style={approveButtonStyle}
                                                        >
                                                            {updatingId === reservation.id
                                                                ? "Updating..."
                                                                : "Approve"}
                                                        </button>

                                                        <button
                                                            onClick={() =>
                                                                updateStatus(
                                                                    reservation.id,
                                                                    "rejected"
                                                                )
                                                            }
                                                            disabled={updatingId === reservation.id}
                                                            style={rejectButtonStyle}
                                                        >
                                                            {updatingId === reservation.id
                                                                ? "Updating..."
                                                                : "Reject"}
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span>No action available</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

const containerStyle = {
    maxWidth: "1200px",
    margin: "30px auto",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
    color: "#FFFFFF"
};

const tabContainerStyle = {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    margin: "25px 0"
};

const tabButtonStyle = {
    padding: "12px 20px",
    backgroundColor: "#374151",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
};

const activeTabStyle = {
    backgroundColor: "#2583FF",
    color: "white"
};

const summaryStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "15px",
    margin: "25px 0"
};

const summaryCardStyle = {
    padding: "20px",
    backgroundColor: "#111C30",
    color: "#FFFFFF",
    border: "1px solid #263653",
    borderRadius: "10px"
};

const tableContainerStyle = {
    width: "100%",
    overflowX: "auto",
    marginTop: "20px"
};

const tableStyle = {
    width: "100%",
    minWidth: "1100px",
    borderCollapse: "collapse",
    backgroundColor: "#111C30",
    color: "#FFFFFF"
};

const cellStyle = {
    padding: "12px",
    border: "1px solid #263653",
    textAlign: "left",
    fontSize: "13px",
    whiteSpace: "nowrap",
    color: "#FFFFFF"
};

const statusStyle = {
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "bold"
};

const actionContainerStyle = {
    display: "flex",
    gap: "5px"
};

const approveButtonStyle = {
    padding: "8px 12px",
    backgroundColor: "#2583FF",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
};

const rejectButtonStyle = {
    padding: "8px 12px",
    backgroundColor: "#6B7280",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
};

export default AdminDashboard;
