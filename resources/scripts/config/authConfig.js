import { API_BASE_URL } from "./apiConfig.js";

export const AUTH_ENDPOINTS = {
  login: `${API_BASE_URL}/api/auth/login`,
  register: `${API_BASE_URL}/api/auth/register`,
};

export const AUTH_SESSION_KEY = "neckington.auth.session";
export const AUTH_REDIRECT_URL = "./Index.Html";
