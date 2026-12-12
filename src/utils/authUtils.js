import instance from "./axios";
import { setAccessToken, clearAccessToken } from "./tokenStore";

export const sendRefreshToken = async () => {
  try {
    const res = await instance.post(
      "auth/refresh-token",
      {},
      { withCredentials: true }
    );

    if (res.status === 401) {
      localStorage.removeItem("auth");
      clearAccessToken();
      return null;
    }
    const accessToken = res.data.accessToken;
    setAccessToken(accessToken);
    return accessToken;
  } catch (error) {
    console.error("Error refreshing token:", error);
    localStorage.removeItem("auth");
    clearAccessToken();
    return null;
  }
};

export const getAuth = () => {
  const storedUser = localStorage.getItem("auth");
  return storedUser ? JSON.parse(storedUser) : null;
};
