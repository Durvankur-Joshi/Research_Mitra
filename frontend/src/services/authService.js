import { authApi } from '../api/authApi'

/**
 * authService — business-logic layer on top of authApi.
 * Keeps raw HTTP calls in authApi and higher-level concerns here.
 */

/**
 * Validate login fields before hitting the network.
 * @param {string} email
 * @param {string} password
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateLoginInput(email, password) {
  if (!email || !email.includes('@')) {
    return { valid: false, error: 'Please enter a valid email address.' }
  }
  if (!password || password.length < 6) {
    return { valid: false, error: 'Password must be at least 6 characters.' }
  }
  return { valid: true }
}

/**
 * Validate signup fields.
 * @param {string} email
 * @param {string} password
 * @param {string} confirmPassword
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateSignupInput(email, password, confirmPassword) {
  if (!email || !email.includes('@')) {
    return { valid: false, error: 'Please enter a valid email address.' }
  }
  if (!password || password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters.' }
  }
  if (password !== confirmPassword) {
    return { valid: false, error: 'Passwords do not match.' }
  }
  return { valid: true }
}

/**
 * Log the user in, persist credentials, and return parsed user data.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ access_token: string, user: object }>}
 */
export async function loginUser(email, password) {
  const { data } = await authApi.login(email, password)
  const { access_token, user } = data

  if (!access_token) {
    throw new Error('No access token returned from server.')
  }

  localStorage.setItem('auth_token', access_token)
  localStorage.setItem('auth_user', JSON.stringify(user ?? { email }))

  return { access_token, user: user ?? { email } }
}

/**
 * Register a new user account.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<object>} server response data
 */
export async function signupUser(email, password) {
  const { data } = await authApi.signup(email, password)
  return data
}

/**
 * Clear local auth state and call the API logout helper.
 */
export function logoutUser() {
  authApi.logout() // removes auth_token + auth_user from localStorage
}

/**
 * Read persisted session from localStorage.
 * @returns {{ token: string|null, user: object|null }}
 */
export function getPersistedSession() {
  const token = localStorage.getItem('auth_token')
  const rawUser = localStorage.getItem('auth_user')

  let user = null
  try {
    user = rawUser ? JSON.parse(rawUser) : null
  } catch {
    user = null
  }

  return { token, user }
}

/**
 * Return true if a valid auth token exists in localStorage.
 * (Does NOT verify the token against the server.)
 */
export function isTokenPresent() {
  return !!localStorage.getItem('auth_token')
}