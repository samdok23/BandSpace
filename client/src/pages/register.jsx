
import { useState } from "react";
import api from "../services/api";

function Register({ onRegister }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            // Create the customer account
            await api.post("/auth/register", formData);

            // Automatically log in using the newly registered account
            const loginResponse = await api.post("/auth/login", {
                email: formData.email,
                password: formData.password
            });

            // Save login information
            localStorage.setItem("token", loginResponse.data.token);
            localStorage.setItem(
                "user",
                JSON.stringify(loginResponse.data.user)
            );

            // Update the App login state
            if (onRegister) {
                onRegister(loginResponse.data.user);
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={containerStyle}>
            <h1>BandSpace</h1>
            <h2>Create an Account</h2>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                />

                <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Password (minimum 6 characters)"
                    value={formData.password}
                    onChange={handleChange}
                    minLength="6"
                    required
                    style={inputStyle}
                />

                <button
                    type="submit"
                    disabled={loading}
                    style={buttonStyle}
                >
                    {loading ? "Creating Account..." : "Register"}
                </button>
            </form>

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}
        </div>
    );
}

const containerStyle = {
    maxWidth: "400px",
    margin: "50px auto",
    padding: "30px",
    border: "1px solid #ddd",
    borderRadius: "10px",
    fontFamily: "Arial"
};

const inputStyle = {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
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

export default Register;
