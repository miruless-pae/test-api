
import api from './api';
import type {
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
  User,
} from '../types/auth.types';

export const authService = {
  async register(data: RegisterPayload) {
    const response = await api.post<RegisterResponse>(
      '/auth/register',
      data,
    );

    return response.data;
  },

  async login(data: LoginPayload) {
    const response = await api.post<LoginResponse>(
      '/auth/login',
      data,
    );

    localStorage.setItem(
      'accessToken',
      response.data.accessToken,
    );

    return response.data;
  },

  async getProfile() {
    const response = await api.get<User>('/auth/me');
    return response.data;
  },

  logout() {
    localStorage.removeItem('accessToken');
  },
};
