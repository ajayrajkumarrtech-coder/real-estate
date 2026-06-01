const API_BASE = process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || 'http://localhost:5000/api';

const handleResponse = async (response) => {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'API request failed');
  }
  return response.json();
};

export async function fetchProperties(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      query.append(key, value);
    }
  });
  const response = await fetch(`${API_BASE}/properties?${query.toString()}`);
  return handleResponse(response);
}

export async function fetchProperty(id) {
  const response = await fetch(`${API_BASE}/properties/${id}`);
  return handleResponse(response);
}

export async function fetchSimilarProperties(id) {
  const response = await fetch(`${API_BASE}/properties/${id}/similar`);
  return handleResponse(response);
}

export async function fetchMe(token) {
  const response = await fetch(`${API_BASE}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return handleResponse(response);
}

export async function loginUser({ email, password }) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(response);
}

export async function registerUser({ name, email, password }) {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  return handleResponse(response);
}

export async function createProperty(formData, token) {
  const response = await fetch(`${API_BASE}/properties`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });
  return handleResponse(response);
}

export async function updateProperty(id, formData, token) {
  const response = await fetch(`${API_BASE}/properties/${id}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });
  return handleResponse(response);
}

export async function deleteProperty(id, token) {
  const response = await fetch(`${API_BASE}/properties/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return handleResponse(response);
}

export async function submitInquiry(propertyId, message, token) {
  const response = await fetch(`${API_BASE}/inquiries`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ propertyId, message }),
  });
  return handleResponse(response);
}

export async function fetchSentInquiries(token) {
  const response = await fetch(`${API_BASE}/inquiries/my`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return handleResponse(response);
}

export async function fetchReceivedInquiries(token, propertyId = '') {
  const query = propertyId ? `?propertyId=${propertyId}` : '';
  const response = await fetch(`${API_BASE}/inquiries/received${query}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return handleResponse(response);
}
