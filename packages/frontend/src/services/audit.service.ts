import api from './api';
import { ApiResponse } from '../types/user.types';

export const auditService = {
    getAllLogs: async (params?: any): Promise<ApiResponse<any[]>> => {
        const res = await api.get('/audit-logs', { params });
        return res.data;
    },

    getLogById: async (id: string): Promise<ApiResponse<any>> => {
        const res = await api.get(`/audit-logs/${id}`);
        return res.data;
    }
};
