import { fetchApi } from './apiClient';

export interface User {
  id?: string;
  email: string;
  fullName: string;
  role: string;
  organizationId: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    return fetchApi<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  register: async (email: string, password: string, fullName: string, orgName?: string): Promise<AuthResponse> => {
    return fetchApi<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, fullName, orgName }),
    });
  },

  getCurrentUser: async (): Promise<User> => {
    return fetchApi<User>('/auth/me');
  },
};
