import api from './api';
import { Teacher, ApiResponse } from '../types/user.types';

export const teacherService = {
    getAllTeachers: async (): Promise<ApiResponse<Teacher[]>> => {
        const response = await api.get('/teachers');
        return response.data;
    },

    getTeacherById: async (id: string): Promise<ApiResponse<Teacher>> => {
        const response = await api.get(`/teachers/${id}`);
        return response.data;
    },

    createTeacher: async (data: Partial<Teacher> & { password: string }): Promise<ApiResponse<Teacher>> => {
        const response = await api.post('/teachers', data);
        return response.data;
    },

    updateTeacher: async (id: string, data: Partial<Teacher>): Promise<ApiResponse<Teacher>> => {
        const response = await api.put(`/teachers/${id}`, data);
        return response.data;
    },

    deleteTeacher: async (id: string): Promise<ApiResponse<void>> => {
        const response = await api.delete(`/teachers/${id}`);
        return response.data;
    },

    getTeacherClasses: async (id: string): Promise<ApiResponse<any[]>> => {
        const response = await api.get(`/teachers/${id}/classes`);
        return response.data;
    },

    assignClass: async (id: string, data: {
        classId: string;
        section: string;
        subject: string;
    }): Promise<ApiResponse<any>> => {
        const response = await api.post(`/teachers/${id}/assign-class`, data);
        return response.data;
    },

    removeClass: async (id: string, classId: string, section: string): Promise<ApiResponse<any>> => {
        const response = await api.delete(`/teachers/${id}/remove-class/${classId}/${section}`);
        return response.data;
    },

    updateStatus: async (id: string, isActive: boolean): Promise<ApiResponse<Teacher>> => {
        const response = await api.patch(`/teachers/${id}/status`, { isActive });
        return response.data;
    },

    getFreeSlots: async (id: string): Promise<ApiResponse<any>> => {
        const response = await api.get(`/teacher-timetable/free-slots/${id}`);
        return response.data;
    },

    getDashboardSummary: async (id: string): Promise<ApiResponse<any>> => {
        const response = await api.get(`/teacher-dashboard/${id}`);
        return response.data;
    },
};
