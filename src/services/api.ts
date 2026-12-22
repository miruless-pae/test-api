import axios from 'axios';

// Fallback ke production API kalau env tidak di-set (misal build Vercel tanpa env var).
// Local dev override via .env.local: VITE_API_URL=http://localhost:3000/api
const API_URL =
  import.meta.env.VITE_API_URL || 'https://vibr-api-capstone.vercel.app/api';

const api = axios.create({
  baseURL: API_URL,
});

// Otomatis menyertakan JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Backend bungkus semua response sukses:
//   { success: true, statusCode: 2xx, message: "Success", data: <isi asli> }
// Kita unwrap di sini supaya service-level pakai `response.data` langsung sebagai
// payload (sama gaya zip reference). Error envelope dilewatkan apa adanya ke
// axios rejection.
api.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (
      body &&
      typeof body === 'object' &&
      'success' in body &&
      'data' in body
    ) {
      response.data = body.data;
    }
    return response;
  },
  (error) => {
    // Attach pesan dari envelope error supaya lebih informatif di UI.
    const body = error.response?.data;
    if (body && typeof body === 'object' && 'message' in body) {
      error.message = body.message;
    }
    return Promise.reject(error);
  },
);

export default api;
