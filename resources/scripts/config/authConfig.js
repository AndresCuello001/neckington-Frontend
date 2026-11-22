import { ApiBaseURL } from './apiConfig.js'

export const AUTH_ENDPOINTS = {
  login: `${ApiBaseURL}/api/auth/login`,
  register: `${ApiBaseURL}/api/auth/register`,
}

export const AUTH_SESSION_KEY = 'neckington.auth.session'
export const AUTH_REDIRECT_URL = './index.html'
