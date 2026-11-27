// api.js – Axios instance for all API calls
// VITE_API_URL is set in .env or during deployment (Vercel/Render)
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api",
});

export default api;
