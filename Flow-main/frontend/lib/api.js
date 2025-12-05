// frontend/lib/api.js
import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  withCredentials: true, // ✅ indispensable pour envoyer cookies HTTPOnly
});

// ✅ Debug global
api.interceptors.response.use(
  res => res,
  err => {
    console.error("API error:", err?.response?.status, err?.response?.data);
    return Promise.reject(err);
  }
);