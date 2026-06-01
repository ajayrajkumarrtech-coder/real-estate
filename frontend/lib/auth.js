const parseJson = (value) => {
  try {
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

const decodeTokenUser = (token) => {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return { id: payload.userId, email: payload.email, name: payload.email };
  } catch {
    return null;
  }
};

const emitAuthChange = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('authchange'));
  }
};

export const getAccessToken = () => typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
export const getRefreshToken = () => typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;

export const getCurrentUser = () => {
  if (typeof window === 'undefined') return null;
  return parseJson(localStorage.getItem('user')) || decodeTokenUser(getAccessToken());
};

export const setAccessToken = (token) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('accessToken', token);
    emitAuthChange();
  }
};

export const setAuthSession = ({ accessToken, refreshToken, user }) => {
  if (typeof window !== 'undefined') {
    if (accessToken) localStorage.setItem('accessToken', accessToken);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    if (user) localStorage.setItem('user', JSON.stringify(user));
    emitAuthChange();
  }
};

export const setCurrentUser = (user) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('user', JSON.stringify(user));
  }
};

export const clearAuthSession = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    emitAuthChange();
  }
};

export const clearAccessToken = clearAuthSession;
export const isAuthenticated = () => Boolean(getAccessToken());
