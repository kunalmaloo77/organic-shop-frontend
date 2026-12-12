import axios from "axios";
import backendUrl from "../config";
import { getAccessToken, setAccessToken, clearAccessToken } from "./tokenStore";

const instance = axios.create({
  baseURL: backendUrl,
});

let refreshPromise = null;
const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${backendUrl}/auth/refresh-token`, {}, { withCredentials: true })
      .then((res) => {
        const token = res.data?.data?.accessToken;
        setAccessToken(token);
        return token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

// Request interceptor (attach access token if present)
instance.interceptors.request.use(
  (config) => {
    const accessToken = getAccessToken();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor (handle 401 errors and refresh token)
instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response &&
      error.response.status === 401 &&
      ["INVALID_TOKEN", "NO_TOKEN"].includes(
        error.response?.data?.errors?.[0]?.code
      ) &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      try {
        // all concurrent 401s share one refresh call; a second call with the
        // same cookie would look like token reuse and revoke every session
        const accessToken = await refreshAccessToken();

        if (accessToken) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return instance(originalRequest);
      } catch (refreshError) {
        console.warn("Refresh token expired. Logging out...");
        localStorage.removeItem("auth");
        clearAccessToken();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default instance;
