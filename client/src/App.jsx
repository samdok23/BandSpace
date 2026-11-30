
import { useEffect, useState } from "react";
import api from "./services/api";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Reservation from "./pages/Reservation";
import MyReservations from "./pages/MyReservations";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
    const [studios, setStudios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [currentPage, setCurrentPage] = useState("studios");

    const [user, setUser] = useState(() => {
        try {
            const savedUser = JSON.parse(localStorage.getItem("user"));
            const token = localStorage.getItem("token");

            return token ? savedUser : null;
        } catch {
            return null;
        }
    });

    useEffect(() => {
        const fetchStudios = async () => {
            try {
                const response = await api.get("/studios");
                setStudios(response.data);
            } catch (err) {
                console.error("Error fetching studios:", err);
                setError("Unable to load studios. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchStudios();
    }, []);

    const handleLogin = (loggedInUser) => {
        setUser(loggedInUser);
        setCurrentPage("studios");
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);
        setCurrentPage("studios");
    };

    if (currentPage === "admin") {
        if (!user || user.role !== "admin") {
            return (
                <div style={pageStyle}>
                    <h2>Access Denied</h2>
                    <button onClick={() => setCurrentPage("studios")}>
                        Back to Studios
                    </button>
                </div>
            );
        }

        return (
            <div>
                <button onClick={() => setCurrentPage("studios")}>
                    Back to Studios
                </button>
                <AdminDashboard />
            </div>
        );
    }

    if (currentPage === "register") {
        return (
            <div>
                <button onClick={() => setCurrentPage("studios")}>
                    Back to Studios
                </button>
                <Register onRegister={handleLogin} />
            </div>
        );
    }

    if (currentPage === "login") {
        return (
            <div>
                <button onClick={() => setCurrentPage("studios")}>
                    Back to Studios
                </button>
                <Login onLogin={handleLogin} />
            </div>
        );
    }

    if (currentPage === "reservation") {
        if (!user || !localStorage.getItem("token")) {
            setCurrentPage("login");
            return null;
        }

        return (
            <div>
                <button onClick={() => setCurrentPage("studios")}>
                    Back to Studios
                </button>
                <Reservation />
            </div>
        );
    }

    if (currentPage === "myReservations") {
        if (!user || !localStorage.getItem("token")) {
            setCurrentPage("login");
            return null;
        }

        return (
            <div>
                <button onClick={() => setCurrentPage("studios")}>
                    Back to Studios
                </button>
                <MyReservations />
            </div>
        );
    }

    if (loading) {
        return <h2>Loading studios...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    return (
        <div style={pageStyle}>
            <h1>BandSpace</h1>
            <p>Find your perfect space to make music.</p>

            {user && <h3>Welcome, {user.name}!</h3>}

            <div style={{ marginBottom: "25px" }}>
                {!user && (
                    <>
                        <button
                            onClick={() => setCurrentPage("register")}
                            style={buttonStyle}
                        >
                            Create an Account
                        </button>

                        <button
                            onClick={() => setCurrentPage("login")}
                            style={darkButtonStyle}
                        >
                            Login
                        </button>
                    </>
                )}

                <button
                    onClick={() => {
                        if (!user || !localStorage.getItem("token")) {
                            setCurrentPage("login");
                        } else {
                            setCurrentPage("reservation");
                        }
                    }}
                    style={buttonStyle}
                >
                    Make a Reservation
                </button>

                <button
                    onClick={() => {
                        if (!user || !localStorage.getItem("token")) {
                            setCurrentPage("login");
                        } else {
                            setCurrentPage("myReservations");
                        }
                    }}
                    style={darkButtonStyle}
                >
                    My Reservations
                </button>

                {user?.role === "admin" && (
                    <button
                        onClick={() => setCurrentPage("admin")}
                        style={adminButtonStyle}
                    >
                        Admin Dashboard
                    </button>
                )}

                {user && (
                    <button
                        onClick={handleLogout}
                        style={logoutButtonStyle}
                    >
                        Logout
                    </button>
                )}
            </div>

            <h2>Available Band Studios</h2>

            <div style={studioGridStyle}>
                {studios.map((studio) => (
                    <div key={studio.id} style={cardStyle}>
                        <h3>{studio.name}</h3>
                        <p>{studio.description}</p>

                        <p>
                            <strong>Capacity:</strong>{" "}
                            {studio.capacity} people
                        </p>

                        <p>
                            <strong>Rental Rate:</strong>{" "}
                            ₱{Number(studio.hourly_rate).toFixed(2)} / hour
                        </p>

                        <p>
                            <strong>Operating Hours:</strong>{" "}
                            {studio.operating_hours}
                        </p>

                        <p>
                            <strong>Status:</strong> {studio.status}
                        </p>

                        <p>
                            <strong>Equipment:</strong>{" "}
                            {studio.equipment || "No equipment listed"}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}

const pageStyle = {
    padding: "30px",
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#f5f5f5",
    minHeight: "100vh"
};

const buttonStyle = {
    padding: "12px 20px",
    margin: "5px",
    backgroundColor: "#166534",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
};

const darkButtonStyle = {
    ...buttonStyle,
    backgroundColor: "#333"
};

const adminButtonStyle = {
    ...buttonStyle,
    backgroundColor: "#1d4ed8"
};

const logoutButtonStyle = {
    ...buttonStyle,
    backgroundColor: "#991b1b"
};

const studioGridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px"
};

const cardStyle = {
    backgroundColor: "white",
    border: "1px solid #ddd",
    borderRadius: "10px",
    padding: "20px",
    boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
};

export default App;
