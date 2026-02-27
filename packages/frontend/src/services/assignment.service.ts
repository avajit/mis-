import api from './api';
import { ApiResponse, Assignment } from '../types/user.types';

export const assignmentService = {
    createAssignment: async (data: Partial<Assignment>): Promise<ApiResponse<Assignment>> => {
        const response = await api.post('/assignments', data);
        return response.data;
    },

    getAssignments: async (teacherId?: string): Promise<ApiResponse<Assignment[]>> => {
        const url = teacherId ? `/assignments?teacherId=${teacherId}` : '/assignments';
        const response = await api.get(url);
        return response.data;
    },

    getClassAssignments: async (classId: string): Promise<ApiResponse<Assignment[]>> => {
        const response = await api.get(`/assignments/class/${classId}`);
        return response.data;
    },

    updateAssignment: async (id: string, data: Partial<Assignment>): Promise<ApiResponse<Assignment>> => {
        const response = await api.put(`/assignments/${id}`, data);
        return response.data;
    },

    deleteAssignment: async (id: string): Promise<ApiResponse<void>> => {
        const response = await api.delete(`/assignments/${id}`);
        return response.data;
    },
};

export default assignmentService;
