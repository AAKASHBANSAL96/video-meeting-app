import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3030/api",
});

export const registerUserRequest = (payload) => api.post("/auth/register", payload);
export const loginUserRequest = (payload) => api.post("/auth/login", payload);
export const getCurrentUserRequest = (token) =>
  api.get("/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
export const getGoogleAvailabilityRequest = () => api.get("/auth/google/available");

export const createMeetingRequest = (payload, token) =>
  api.post("/meetings", payload, {
    headers: token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : undefined,
  });

export const getMeetingRequest = (roomId) => api.get(`/meetings/${roomId}`);
