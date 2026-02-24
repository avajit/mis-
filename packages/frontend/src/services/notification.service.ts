import api from './api';
import { Notification, ApiResponse, NotificationType } from '../types/user.types';

export const notificationService = {
    getAll: async (params?: {
        read?: boolean;
        type?: NotificationType;
        priority?: 'low' | 'medium' | 'high';
        page?: number;
        limit?: number;
    }): Promise<ApiResponse<Notification[]>> => {
        const response = await api.get('/notifications', { params });
        return response.data;
    },

    getById: async (id: string): Promise<ApiResponse<Notification>> => {
        const response = await api.get(`/notifications/${id}`);
        return response.data;
    },

    getUnreadCount: async (): Promise<ApiResponse<{ count: number }>> => {
        const response = await api.get('/notifications/unread-count');
        return response.data;
    },

    markAsRead: async (id: string): Promise<ApiResponse<Notification>> => {
        const response = await api.patch(`/notifications/${id}/read`);
        return response.data;
    },

    markAllAsRead: async (): Promise<ApiResponse<{ modifiedCount: number }>> => {
        const response = await api.patch('/notifications/read-all');
        return response.data;
    },

    delete: async (id: string): Promise<ApiResponse<void>> => {
        const response = await api.delete(`/notifications/${id}`);
        return response.data;
    },

    create: async (data: {
        recipient: string;
        type: NotificationType;
        title: string;
        message: string;
        priority?: 'low' | 'medium' | 'high';
    }): Promise<ApiResponse<Notification>> => {
        const response = await api.post('/notifications', data);
        return response.data;
    },

    sendBroadcast: async (data: {
        title: string;
        message: string;
        priority?: 'low' | 'medium' | 'high';
        type?: NotificationType;
    }): Promise<ApiResponse<{ broadcastCount: number }>> => {
        const response = await api.post('/notifications/broadcast', data);
        return response.data;
    },
};
