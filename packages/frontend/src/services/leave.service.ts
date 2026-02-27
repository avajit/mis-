import api from './api';
import { ApiResponse } from '../types/user.types';

export const leaveService = {
    applyLeave: async (data: any): Promise<ApiResponse<any>> => {
        const response = await api.post('/teacher-leaves', data);
        return response.data;
    },

    getAllLeaves: async (): Promise<ApiResponse<any[]>> => {
        const response = await api.get('/teacher-leaves');
        return response.data;
    },

    getLeaveHistory: async (teacherId?: string): Promise<ApiResponse<any[]>> => {
        const response = await api.get('/teacher-leaves/history', { params: { teacherId } });
        return response.data;
    },

    approveLeave: async (id: string, remarks: string): Promise<ApiResponse<any>> => {
        const response = await api.put(`/teacher-leaves/${id}/approve`, { remarks });
        return response.data;
    },

    rejectLeave: async (id: string, remarks: string): Promise<ApiResponse<any>> => {
        const response = await api.put(`/teacher-leaves/${id}/reject`, { remarks });
        return response.data;
    },
};
