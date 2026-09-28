import api from './client';

export function login(username, password) {
  return api('/account/login/', {
    method: 'POST',
    body: { username, password },
  });
}

export function register(username, email, password, confirmPassword, role) {
  return api('/account/register/', {
    method: 'POST',
    body: {
      username,
      email,
      password,
      confirm_password: confirmPassword,
      role,
    },
  });
}