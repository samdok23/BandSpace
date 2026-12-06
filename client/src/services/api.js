import axios from "axios";

console.log("BANDSPACE API.JS LOADED!");

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
    headers: {
        "Content-Type": "application/json"
    }
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        console.log("API Request:", config.url);
        console.log("Token exists:", Boolean(token));

        if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;

            console.log("Authorization header attached:", true);
        } else {
            console.log("Authorization header attached:", false);
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;