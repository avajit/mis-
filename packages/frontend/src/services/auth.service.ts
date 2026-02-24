import api from './api';
import { LoginCredentials, AuthResponse, User, ResetPasswordData, ChangePasswordData, RefreshTokenResponse, Session } from '../types/user.types';

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await api.post<{ success: boolean; data: AuthResponse }>('/auth/login', credentials);
    return response.data.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<{ success: boolean; data: User }>('/auth/me');
    return response.data.data;
  },

  forgotPassword: async (email: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (data: ResetPasswordData): Promise<{ success: boolean; message: string }> => {
    const response = await api.post('/auth/reset-password', data);
    return response.data;
  },

  changePassword: async (data: ChangePasswordData): Promise<{ success: boolean; message: string }> => {
    const response = await api.post('/auth/change-password', data);
    return response.data;
  },

  refreshToken: async (): Promise<string> => {
    const response = await api.post<RefreshTokenResponse>('/auth/refresh-token');
    const newToken = response.data.token;
    localStorage.setItem('token', newToken);
    return newToken;
  },

  // Session Management
  getSessions: async (): Promise<{ success: boolean; data: Session[] }> => {
    const response = await api.get('/auth/sessions');
    return response.data;
  },

  revokeSession: async (id: string): Promise<{ success: boolean }> => {
    const response = await api.delete(`/auth/sessions/${id}`);
    return response.data;
  },

  revokeAllSessions: async (): Promise<{ success: boolean }> => {
    const response = await api.delete('/auth/sessions/all');
    return response.data;
  },

  // Email Verification
  verifyEmail: async (token: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.post('/auth/verify-email', { token });
    return response.data;
  },

  resendVerification: async (): Promise<{ success: boolean; message: string }> => {
    const response = await api.post('/auth/resend-verification');
    return response.data;
  },

  // 2FA
  enable2FA: async (): Promise<{ success: boolean }> => {
    const response = await api.post('/auth/2fa/enable');
    return response.data;
  },

  verify2FA: async (code: string): Promise<{ success: boolean }> => {
    const response = await api.post('/auth/2fa/verify', { code });
    return response.data;
  },

  disable2FA: async (): Promise<{ success: boolean }> => {
    const response = await api.post('/auth/2fa/disable');
    return response.data;
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('token');
  },

  getToken: (): string | null => {
    return localStorage.getItem('token');
  },

  getUser: (): User | null => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  setAuthData: (token: string, user: User): void => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },
};