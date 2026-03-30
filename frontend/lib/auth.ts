export const getToken = () =>
  typeof window !== 'undefined' ? localStorage.getItem('feedpulse_token') : null;

export const setToken = (t: string) => localStorage.setItem('feedpulse_token', t);
export const clearToken = () => localStorage.removeItem('feedpulse_token');

export const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`,
});