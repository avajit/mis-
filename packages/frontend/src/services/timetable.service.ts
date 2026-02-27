import api from './api';
import { ApiResponse, Timetable } from '../types/user.types';

export const timetableService = {
    getTimetable: async (teacherId?: string): Promise<ApiResponse<Timetable[]>> => {
        const url = teacherId ? `/teacher-timetable?teacherId=${teacherId}` : '/teacher-timetable';
        const response = await api.get(url);
        return response.data;
    },

    addPeriod: async (data: any): Promise<ApiResponse<any>> => {
        const response = await api.post('/teacher-timetable', data);
        return response.data;
    },

    updatePeriod: async (id: string, data: any): Promise<ApiResponse<any>> => {
        const response = await api.put(`/teacher-timetable/${id}`, data);
        return response.data;
    },

    removePeriod: async (id: string): Promise<ApiResponse<void>> => {
        const response = await api.delete(`/teacher-timetable/${id}`);
        return response.data;
    },

    getFreeSlots: async (teacherId: string): Promise<ApiResponse<any>> => {
        const response = await api.get(`/teacher-free-slots/${teacherId}`);
        return response.data;
    },
};

export default timetableService;
