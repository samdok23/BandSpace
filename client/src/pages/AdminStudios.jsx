
import { useEffect, useState } from "react";
import api from "../services/api";

function AdminStudios() {
    const [studios, setStudios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);

    const emptyForm = {
        name: "",
        description: "",
        capacity: "",
        hourly_rate: "",
        operating_hours: "",
        status: "available"
    };

    const [formData, setFormData] = useState(emptyForm);

    useEffect(() => {
        fetchStudios();
    }, []);

    const fetchStudios = async () => {
        try {
            const response = await api.get("/studios");
            setStudios(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load studios."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setFormData(emptyForm);
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");
        setSaving(true);

        try {
            if (editingId) {
                const response = await api.put(
                    `/studios/${editingId}`,
                    formData
                );

                setMessage(
                    response.data.message || "Studio updated successfully!"
                );
            } else {
                const response = await api.post("/studios", formData);

                setMessage(
                    response.data.message || "Studio added successfully!"
                );
            }

            resetForm();
            await fetchStudios();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save studio details."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (studio) => {
        setEditingId(studio.id);

        setFormData({
            name: studio.name,
            description: studio.description || "",
            capacity: String(studio.capacity),
            hourly_rate: String(studio.hourly_rate),
            operating_hours: studio.operating_hours || "",
            status: studio.status
        });

        setMessage("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleDelete = async (studioId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this studio?"
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {
            const response = await api.delete(`/studios/${studioId}`);

            setMessage(
                response.data.message || "Studio deleted successfully!"
            );

            await fetchStudios();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete studio."
            );
        }
    };

    return (
        <div style={containerStyle}>
            <h1>Studio Management</h1>

            <p style={subtitleStyle}>
                Add, edit, and manage your BandSpace studios.
            </p>

            <div style={formCardStyle}>
                <h2>{editingId ? "Edit Studio" : "Add New Studio"}</h2>

                <form onSubmit={handleSubmit}>
                    <label style={labelStyle}>Studio Name</label>
                    <input
                        type="text"
                        name="name"
                        placeholder="Enter studio name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        style={inputStyle}
                    />

                    <label style={labelStyle}>Description</label>
                    <textarea
                        name="description"
                        placeholder="Enter studio description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        style={textareaStyle}
                    />

                    <label style={labelStyle}>Capacity</label>
                    <input
                        type="number"
                        name="capacity"
                        placeholder="Number of people"
                        value={formData.capacity}
                        onChange={handleChange}
                        min="1"
                        required
                        style={inputStyle}
                    />

                    <label style={labelStyle}>Hourly Rate (₱)</label>
                    <input
                        type="number"
                        name="hourly_rate"
                        placeholder="Enter hourly rate"
                        value={formData.hourly_rate}
                        onChange={handleChange}
                        min="1"
                        step="0.01"
                        required
                        style={inputStyle}
                    />

                    <label style={labelStyle}>Operating Hours</label>
                    <input
                        type="text"
                        name="operating_hours"
                        placeholder="Example: 9 AM - 10 PM"
                        value={formData.operating_hours}
                        onChange={handleChange}
                        required
                        style={inputStyle}
                    />

                    <label style={labelStyle}>Status</label>
                    <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        style={inputStyle}
                    >
                        <option value="available">Available</option>
                        <option value="unavailable">Unavailable</option>
                    </select>

                    <button
                        type="submit"
                        disabled={saving}
                        style={saveButtonStyle}
                    >
                        {saving
                            ? "Saving..."
                            : editingId
                                ? "Update Studio"
                                : "Add Studio"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            style={cancelButtonStyle}
                        >
                            Cancel Edit
                        </button>
                    )}
                </form>

                {message && (
                    <p style={{ color: "#D1D5DB" }}>{message}</p>
                )}

                {error && (
                    <p style={{ color: "#f87171" }}>{error}</p>
                )}
            </div>

            <h2>Existing Studios</h2>

            {loading && <p>Loading studios...</p>}

            {!loading && studios.length === 0 && (
                <p>No studios found.</p>
            )}

            <div style={gridStyle}>
                {studios.map((studio) => (
                    <div key={studio.id} style={studioCardStyle}>
                        <h3>{studio.name}</h3>

                        <p>{studio.description}</p>

                        <p>
                            <strong>Capacity:</strong>{" "}
                            {studio.capacity} people
                        </p>

                        <p>
                            <strong>Rate:</strong>{" "}
                            ₱{Number(studio.hourly_rate).toFixed(2)} / hour
                        </p>

                        <p>
                            <strong>Operating Hours:</strong>{" "}
                            {studio.operating_hours}
                        </p>

                        <p>
                            <strong>Status:</strong>{" "}
                            <span style={{
                                color: studio.status === "available"
                                    ? "#22C55E"
                                    : "#9CA3AF",
                                fontWeight: "bold"
                            }}>
                                {studio.status.toUpperCase()}
                            </span>
                        </p>

                        <div>
                            <button
                                onClick={() => handleEdit(studio)}
                                style={editButtonStyle}
                            >
                                Edit
                            </button>

                            <button
                                onClick={() => handleDelete(studio.id)}
                                style={deleteButtonStyle}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

const containerStyle = {
    maxWidth: "1000px",
    margin: "30px auto",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
    color: "#FFFFFF"
};

const subtitleStyle = {
    color: "#D1D5DB",
    marginBottom: "25px"
};

const formCardStyle = {
    backgroundColor: "#111C30",
    color: "#FFFFFF",
    border: "1px solid #263653",
    borderRadius: "10px",
    padding: "25px",
    marginBottom: "35px"
};

const labelStyle = {
    display: "block",
    marginBottom: "6px",
    fontWeight: "bold",
    color: "#FFFFFF"
};

const inputStyle = {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    boxSizing: "border-box",
    border: "1px solid #374151",
    borderRadius: "5px",
    backgroundColor: "#080D19",
    color: "#FFFFFF"
};

const textareaStyle = {
    ...inputStyle,
    minHeight: "90px",
    resize: "vertical"
};

const saveButtonStyle = {
    padding: "12px 20px",
    backgroundColor: "#6B7280",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    marginRight: "8px"
};

const cancelButtonStyle = {
    ...saveButtonStyle,
    backgroundColor: "#374151"
};

const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px"
};

const studioCardStyle = {
    backgroundColor: "#111C30",
    color: "#FFFFFF",
    border: "1px solid #263653",
    borderRadius: "10px",
    padding: "20px"
};

const editButtonStyle = {
    padding: "9px 16px",
    backgroundColor: "#2583FF",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    marginRight: "8px"
};

const deleteButtonStyle = {
    padding: "9px 16px",
    backgroundColor: "#6B7280",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
};

export default AdminStudios;
