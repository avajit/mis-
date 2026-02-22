import api from './api';
import { DisciplineRecord, ApiResponse, DisciplineType, SeverityLevel } from '../types/user.types';

export const disciplineService = {
    getAll: async (params?: {
        student?: string;
        teacher?: string;
        type?: DisciplineType;
        severity?: SeverityLevel;
        resolved?: boolean;
        startDate?: string;
        endDate?: string;
        page?: number;
        limit?: number;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
    }): Promise<ApiResponse<DisciplineRecord[]>> => {
        const response = await api.get('/discipline', { params });
        return response.data;
    },

    getById: async (id: string): Promise<ApiResponse<DisciplineRecord>> => {
        const response = await api.get(`/discipline/${id}`);
        return response.data;
    },

    getByStudent: async (studentId: string, page?: number, limit?: number): Promise<ApiResponse<DisciplineRecord[]>> => {
        const response = await api.get(`/discipline/student/${studentId}`, {
            params: { page, limit },
        });
        return response.data;
    },

    getStats: async (): Promise<ApiResponse<{
        byType: Record<string, number>;
        bySeverity: Record<string, number>;
        last30Days: number;
        unresolved: number;
        total: number;
    }>> => {
        const response = await api.get('/discipline/stats');
        return response.data;
    },

    create: async (data: {
        student: string;
        type: DisciplineType;
        description: string;
        severity: SeverityLevel;
        actionTaken?: string;
    }): Promise<ApiResponse<DisciplineRecord>> => {
        const response = await api.post('/discipline', data);
        return response.data;
    },

    update: async (id: string, data: Partial<DisciplineRecord>): Promise<ApiResponse<DisciplineRecord>> => {
        const response = await api.put(`/discipline/${id}`, data);
        return response.data;
    },

    resolve: async (id: string, remarks?: string): Promise<ApiResponse<DisciplineRecord>> => {
        const response = await api.patch(`/discipline/${id}/resolve`, { remarks });
        return response.data;
    },

    delete: async (id: string): Promise<ApiResponse<void>> => {
        const response = await api.delete(`/discipline/${id}`);
        return response.data;
    },
};
