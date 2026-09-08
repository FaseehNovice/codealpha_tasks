import axios from "axios";

// Backend sets an httpOnly "jwt" cookie, so every request must include credentials.
// In dev, Vite proxies /api to http://localhost:5000 (see vite.config.js).
const api = axios.create({
	baseURL: "/api",
	withCredentials: true,
});

export default api;
