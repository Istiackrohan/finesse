export const ADMIN_SESSION_KEY = 'finesse_admin_session';
export const FRONTEND_CONTENT_KEY = 'finesse_frontend_content';

export const adminCredentials = {
  email: import.meta.env.VITE_ADMIN_EMAIL || 'admin@finesseauto.studio',
  password: import.meta.env.VITE_ADMIN_PASSWORD || 'finesse123'
};

export function isAdminAuthenticated() {
  return localStorage.getItem(ADMIN_SESSION_KEY) === 'active';
}

export function loginAdmin(email, password) {
  const valid = email.trim().toLowerCase() === adminCredentials.email.toLowerCase() && password === adminCredentials.password;
  if (valid) {
    localStorage.setItem(ADMIN_SESSION_KEY, 'active');
  }
  return valid;
}

export function logoutAdmin() {
  localStorage.removeItem(ADMIN_SESSION_KEY);
}
