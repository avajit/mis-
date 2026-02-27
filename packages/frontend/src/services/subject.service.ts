import api from './api';
import { ApiResponse } from '../types/user.types';

export const subjectService = {
    getAllSubjects: async (): Promise<ApiResponse<any[]>> => {
        const response = await api.get('/subjects');
        return response.data;
    },

    createSubject: async (data: any): Promise<ApiResponse<any>> => {
        const response = await api.post('/subjects', data);
        return response.data;
    },

    deleteSubject: async (id: string): Promise<ApiResponse<void>> => {
        const response = await api.delete(`/subjects/${id}`);
        return response.data;
    },
};
