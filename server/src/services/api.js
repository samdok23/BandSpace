import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5000/api",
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