const API_BASE_URL = 'http://localhost:8000/api';

export const fetchAPI = async (endpoint, options = {}) => {
  const token = localStorage.getItem('access_token');
  
  const headers = { ...options.headers };

  // Only set Content-Type to JSON if body is NOT FormData
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Handle unauthorized (e.g., token expired)
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
      window.location.href = '/login';
    }
    throw new Error('Unauthorized');
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw { status: response.status, data };
  }

  return data;
};

export const login = async (username, password) => {
  const data = await fetchAPI('/auth/login/', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  
  if (data?.access) {
    localStorage.setItem('access_token', data.access);
    localStorage.setItem('refresh_token', data.refresh);
  }
  return data;
};

export const register = async (userData) => {
  return fetchAPI('/auth/register/', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

export const getDashboard = async () => {
  return fetchAPI('/dashboard/');
};

export const getProjects = async () => {
  return fetchAPI('/projects/');
};

export const getBugs = async () => {
  return fetchAPI('/bugs/');
};

export const getRequirements = async (projectId) => {
  const reqs = await fetchAPI('/requirements/');
  return reqs.filter(r => r.project === projectId);
};

export const getFeatures = async (projectId) => {
  const feats = await fetchAPI('/features/');
  return feats.filter(f => f.project === projectId);
};

export const uploadRequirement = async (projectId, title, file) => {
  const formData = new FormData();
  formData.append('project', projectId);
  formData.append('title', title);
  formData.append('document', file);
  return fetchAPI('/requirements/', { method: 'POST', body: formData });
};

export const createFeature = async (projectId, name, acceptanceCriteria) => {
  return fetchAPI('/features/', {
    method: 'POST',
    body: JSON.stringify({ project: projectId, name, acceptance_criteria: acceptanceCriteria }),
  });
};
