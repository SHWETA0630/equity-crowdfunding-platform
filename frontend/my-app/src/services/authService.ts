import api from "./api";

export const loginUser = async (data: Record<string, any>) => {
  const response = await api.post("/Auth/login", data);
  return response.data;
};

export const registerUser = async (data: Record<string, any>) => {
  const response = await api.post("/Auth/register", data);
  return response.data;
};