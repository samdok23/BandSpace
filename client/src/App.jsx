
import { useEffect, useState } from "react";
import api from "./services/api";

import Register from "./pages/register.jsx";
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

    const openPage = (page) => {
        if (
            ["reservation", "myReservations", "admin"].includes(page) &&
            (!user || !localStorage.getItem("token"))
        ) {
            setCurrentPage("login");
            return;
        }

        setCurrentPage(page);
    };

    const isAvailable = (studio) => studio.status === "available";

    const getStudioImage = (studio) => {
        const name = studio.name.toLowerCase();

        if (name.includes("studio a") || name.includes("rehearsal")) {
            return "/studio-a.jpg";
        }

        if (name.includes("studio b") || name.includes("recording")) {
            return "/studio-b.jpg";
        }

        if (name.includes("studio c") || name.includes("practice")) {
            return "/studio-c.jpg";
        }

        return "/studio-a.jpg";
    };

    if (currentPage === "admin") {
        if (!user || user.role !== "admin") {
            return (
                <div style={pageStyle}>
                    <div style={innerPageStyle}>
                        <h2>Access Denied</h2>
                        <button
                            style={primaryButton}
                            onClick={() => setCurrentPage("studios")}
                        >
                            Back to Home
                        </button>
                    </div>
                </div>
            );
        }

        return (
            <div style={pageStyle}>
                <header style={innerNav}>
                    <h2 style={logo} onClick={() => setCurrentPage("studios")}>
                        BandSpace
                    </h2>
                    <button
                        style={secondaryButton}
                        onClick={() => setCurrentPage("studios")}
                    >
                        Back to Home
                    </button>
                </header>
                <AdminDashboard />
            </div>
        );
    }

    if (currentPage === "register") {
        return (
            <div style={pageStyle}>
                <header style={innerNav}>
                    <h2 style={logo} onClick={() => setCurrentPage("studios")}>
                        BandSpace
                    </h2>
                    <button
                        style={secondaryButton}
                        onClick={() => setCurrentPage("studios")}
                    >
                        Back to Home
                    </button>
                </header>
                <Register onRegister={handleLogin} />
            </div>
        );
    }

    if (currentPage === "login") {
        return (
            <div style={pageStyle}>
                <header style={innerNav}>
                    <h2 style={logo} onClick={() => setCurrentPage("studios")}>
                        BandSpace
                    </h2>
                    <button
                        style={secondaryButton}
                        onClick={() => setCurrentPage("studios")}
                    >
                        Back to Home
                    </button>
                </header>
                <Login onLogin={handleLogin} />
            </div>
        );
    }

    if (currentPage === "reservation") {
        if (!user || !localStorage.getItem("token")) {
            return (
                <div style={pageStyle}>
                    <button
                        style={secondaryButton}
                        onClick={() => setCurrentPage("login")}
                    >
                        Please log in to continue
                    </button>
                </div>
            );
        }

        return (
            <div style={pageStyle}>
                <header style={innerNav}>
                    <h2 style={logo} onClick={() => setCurrentPage("studios")}>
                        BandSpace
                    </h2>
                    <button
                        style={secondaryButton}
                        onClick={() => setCurrentPage("studios")}
                    >
                        Back to Home
                    </button>
                </header>
                <Reservation />
            </div>
        );
    }

    if (currentPage === "myReservations") {
        if (!user || !localStorage.getItem("token")) {
            return (
                <div style={pageStyle}>
                    <button
                        style={secondaryButton}
                        onClick={() => setCurrentPage("login")}
                    >
                        Please log in to continue
                    </button>
                </div>
            );
        }

        return (
            <div style={pageStyle}>
                <header style={innerNav}>
                    <h2 style={logo} onClick={() => setCurrentPage("studios")}>
                        BandSpace
                    </h2>
                    <button
                        style={secondaryButton}
                        onClick={() => setCurrentPage("studios")}
                    >
                        Back to Home
                    </button>
                </header>
                <MyReservations />
            </div>
        );
    }

    if (loading) {
        return (
            <div style={pageStyle}>
                <h2 style={{ textAlign: "center" }}>Loading studios...</h2>
            </div>
        );
    }

    if (error) {
        return (
            <div style={pageStyle}>
                <h2 style={{ textAlign: "center" }}>{error}</h2>
            </div>
        );
    }

    return (
        <div style={pageStyle}>
            <nav style={navStyle}>
                <h2 style={logo} onClick={() => setCurrentPage("studios")}>
                    BandSpace<span style={{ color: "#6B7280" }}>.</span>
                </h2>

                <div style={navLinks}>
                    <button
                        style={navButton}
                        onClick={() => setCurrentPage("studios")}
                    >
                        Home
                    </button>

                    {user && (
                        <button
                            style={navButton}
                            onClick={() => openPage("myReservations")}
                        >
                            My Reservations
                        </button>
                    )}

                    {user?.role === "admin" && (
                        <button
                            style={navButton}
                            onClick={() => openPage("admin")}
                        >
                            Admin Dashboard
                        </button>
                    )}

                    {!user ? (
                        <>
                            <button
                                style={navButton}
                                onClick={() => setCurrentPage("login")}
                            >
                                Login
                            </button>

                            <button
                                style={primaryButton}
                                onClick={() => setCurrentPage("register")}
                            >
                                Get Started
                            </button>
                        </>
                    ) : (
                        <button
                            style={primaryButton}
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    )}
                </div>
            </nav>

            <main>
                <section style={heroStyle}>
                    <div style={heroContent}>
                        <p style={eyebrow}>YOUR MUSIC, YOUR SPACE</p>

                        <h1 style={heroTitle}>
                            Make Music.
                            <br />
                            Make Memories.
                        </h1>

                        <p style={heroDescription}>
                            Find the perfect space to practice, create,
                            record, and make music together.
                        </p>

                        {user && (
                            <p style={welcomeText}>
                                Welcome back, {user.name}!
                            </p>
                        )}

                        <button
                            style={heroButton}
                            onClick={() => openPage("reservation")}
                        >
                            Reserve a Studio →
                        </button>
                    </div>
                </section>

                <section style={studioSection}>
                    <div style={sectionHeading}>
                        <div>
                            <p style={eyebrow}>FIND YOUR SOUND</p>
                            <h2 style={sectionTitle}>
                                Explore Our Studios
                            </h2>
                            <p style={sectionDescription}>
                                Choose a space that matches your music needs.
                            </p>
                        </div>
                    </div>

                    {studios.length === 0 ? (
                        <p>No studios available at the moment.</p>
                    ) : (
                        <div style={studioGrid}>
                            {studios.map((studio) => (
                                <div key={studio.id} style={studioCard}>
                                    <img
                                        src={getStudioImage(studio)}
                                        alt={studio.name}
                                        style={studioImage}
                                    />

                                    <div style={studioCardTop}>
                                        <span style={studioCategory}>
                                            BANDSPACE STUDIO
                                        </span>

                                        <span
                                            style={{
                                                ...statusBadge,
                                                backgroundColor: "#374151",
                                                color: "#FFFFFF"
                                            }}
                                        >
                                            {studio.status}
                                        </span>
                                    </div>

                                    <h3 style={studioName}>
                                        {studio.name}
                                    </h3>

                                    <p style={studioDescription}>
                                        {studio.description}
                                    </p>

                                    <div style={studioDetails}>
                                        <p>
                                            <strong>Capacity:</strong>{" "}
                                            {studio.capacity} people
                                        </p>

                                        <p>
                                            <strong>Operating Hours:</strong>{" "}
                                            {studio.operating_hours}
                                        </p>

                                        <p>
                                            <strong>Equipment:</strong>{" "}
                                            {studio.equipment || "No equipment listed"}
                                        </p>
                                    </div>

                                    <div style={cardFooter}>
                                        <div>
                                            <span style={priceLabel}>
                                                Starting at
                                            </span>
                                            <h3 style={price}>
                                                ₱{Number(studio.hourly_rate).toFixed(2)}
                                                <span style={perHour}> / hour</span>
                                            </h3>
                                        </div>

                                        <button
                                            style={{
                                                ...cardButton,
                                                opacity: isAvailable(studio) ? 1 : 0.5,
                                                cursor: isAvailable(studio)
                                                    ? "pointer"
                                                    : "not-allowed"
                                            }}
                                            disabled={!isAvailable(studio)}
                                            onClick={() => openPage("reservation")}
                                        >
                                            {isAvailable(studio)
                                                ? "Book Now"
                                                : "Unavailable"}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section style={bottomBanner}>
                    <h2>Ready to make some music?</h2>
                    <p>
                        Your next practice session starts with the right space.
                    </p>
                    <button
                        style={heroButton}
                        onClick={() => openPage("reservation")}
                    >
                        Book Your Session
                    </button>
                </section>
            </main>

            <footer style={footerStyle}>
                <h2 style={footerLogo}>BandSpace.</h2>
                <p>Find your sound. Create your music.</p>
                <p>© 2026 BandSpace. All rights reserved.</p>
            </footer>
        </div>
    );
}

const pageStyle = {
    minHeight: "100vh",
    backgroundColor: "#080D19",
    color: "#FFFFFF",
    fontFamily: "Arial, sans-serif"
};

const navStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    padding: "18px 7%",
    backgroundColor: "#111C30",
    color: "white"
};

const innerNav = {
    ...navStyle,
    marginBottom: "30px"
};

const logo = {
    margin: 0,
    fontSize: "27px",
    fontWeight: "bold",
    cursor: "pointer",
    color: "white"
};

const navLinks = {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px"
};

const navButton = {
    background: "transparent",
    border: "none",
    color: "white",
    padding: "10px",
    cursor: "pointer",
    fontSize: "14px"
};

const primaryButton = {
    backgroundColor: "#6B7280",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "6px",
    padding: "12px 20px",
    fontWeight: "bold",
    cursor: "pointer"
};

const secondaryButton = {
    ...primaryButton,
    backgroundColor: "#374151"
};

const heroStyle = {
    minHeight: "430px",
    backgroundColor: "#111C30",
    color: "white",
    display: "flex",
    alignItems: "center",
    padding: "55px 9%",
    boxSizing: "border-box"
};

const heroContent = {
    maxWidth: "650px"
};

const eyebrow = {
    color: "#6B7280",
    fontSize: "12px",
    fontWeight: "bold",
    letterSpacing: "3px",
    marginBottom: "15px"
};

const heroTitle = {
    fontSize: "clamp(42px, 6vw, 68px)",
    lineHeight: "1.1",
    margin: "0 0 20px"
};

const heroDescription = {
    color: "#D1D5DB",
    fontSize: "17px",
    lineHeight: "1.7",
    maxWidth: "520px"
};

const welcomeText = {
    color: "#D1D5DB",
    fontWeight: "bold"
};

const heroButton = {
    backgroundColor: "#6B7280",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "6px",
    padding: "14px 24px",
    marginTop: "15px",
    fontSize: "15px",
    fontWeight: "bold",
    cursor: "pointer"
};

const studioSection = {
    padding: "65px 7%"
};

const sectionHeading = {
    marginBottom: "30px"
};

const sectionTitle = {
    fontSize: "34px",
    margin: "0 0 10px",
    color: "#FFFFFF"
};

const sectionDescription = {
    color: "#D1D5DB",
    lineHeight: "1.6"
};

const studioGrid = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
    gap: "25px"
};

const studioCard = {
    backgroundColor: "#111C30",
    borderRadius: "12px",
    padding: "25px",
    border: "1px solid #263653",
    boxShadow: "0 5px 18px rgba(0, 0, 0, 0.35)",
    display: "flex",
    flexDirection: "column"
};

const studioImage = {
    width: "100%",
    height: "190px",
    objectFit: "cover",
    borderRadius: "8px",
    marginBottom: "18px"
};

const studioCardTop = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px"
};

const studioCategory = {
    fontSize: "10px",
    fontWeight: "bold",
    letterSpacing: "1.5px",
    color: "#9CA3AF"
};

const statusBadge = {
    fontSize: "11px",
    fontWeight: "bold",
    padding: "6px 10px",
    borderRadius: "20px",
    textTransform: "capitalize"
};

const studioName = {
    color: "#FFFFFF",
    fontSize: "23px",
    marginBottom: "10px"
};

const studioDescription = {
    color: "#D1D5DB",
    lineHeight: "1.6",
    minHeight: "75px"
};

const studioDetails = {
    borderTop: "1px solid #263653",
    borderBottom: "1px solid #263653",
    padding: "12px 0",
    marginTop: "10px",
    fontSize: "13px",
    lineHeight: "1.5",
    color: "#D1D5DB"
};

const cardFooter = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
    marginTop: "20px"
};

const priceLabel = {
    color: "#9CA3AF",
    fontSize: "11px"
};

const price = {
    color: "#FFFFFF",
    margin: "5px 0",
    fontSize: "21px"
};

const perHour = {
    fontSize: "12px",
    fontWeight: "normal",
    color: "#D1D5DB"
};

const cardButton = {
    backgroundColor: "#2583FF",
    color: "white",
    border: "none",
    borderRadius: "6px",
    padding: "11px 15px",
    fontWeight: "bold",
    cursor: "pointer"
};

const bottomBanner = {
    backgroundColor: "#374151",
    textAlign: "center",
    padding: "55px 20px",
    color: "#FFFFFF"
};

const footerStyle = {
    backgroundColor: "#080D19",
    color: "#FFFFFF",
    textAlign: "center",
    padding: "35px 20px",
    fontSize: "13px"
};

const footerLogo = {
    color: "#9CA3AF",
    margin: "0 0 10px",
    fontSize: "25px"
};

const innerPageStyle = {
    textAlign: "center",
    padding: "50px"
};

export default App;
