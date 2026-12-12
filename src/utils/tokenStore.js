// Access token lives only in JS memory (not web storage), so it is never
// readable from storage and is dropped on reload; the interceptor in
// axios.js gets a fresh one from the refresh-token cookie when needed.
let accessToken = null;

export const getAccessToken = () => accessToken;
export const setAccessToken = (token) => {
  accessToken = token || null;
};
export const clearAccessToken = () => {
  accessToken = null;
};
