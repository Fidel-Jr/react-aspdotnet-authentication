import api from "./axios";

export const profile = () => api.get("/profile");
