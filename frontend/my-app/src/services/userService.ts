const API_BASE_URL = "https://localhost:7295/api";

export const getUsers = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_BASE_URL}/Users` , {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    }
  });

  return response.json();
};