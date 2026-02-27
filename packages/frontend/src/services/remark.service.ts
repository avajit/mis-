import api from './api';
import { ApiResponse } from '../types/user.types';

export const remarkService = {
    addRemark: async (data: any): Promise<ApiResponse<any>> => {
        const response = await api.post('/remarks', data);
        return response.data;
    },

    getStudentRemarks: async (studentId: string): Promise<ApiResponse<any[]>> => {
        const response = await api.get(`/remarks/student/${studentId}`);
        return response.data;
    },

    deleteRemark: async (id: string): Promise<ApiResponse<void>> => {
        const response = await api.delete(`/remarks/${id}`);
        return response.data;
    },
};
