import api from './api';
import {
    ApiResponse,
    Assignment,
    Result,
    Timetable,
    Material,
    CalendarEvent
} from '../types/user.types';

const academicService = {
    // Assignments
    getAssignments: async (classId: string, section: string) => {
        const response = await api.get<ApiResponse<Assignment[]>>(`/academic/assignments?classId=${classId}&section=${section}`);
        return response.data;
    },

    getTeacherAssignments: async () => {
        const response = await api.get<ApiResponse<Assignment[]>>('/academic/assignments');
        return response.data;
    },

    createAssignment: async (data: Partial<Assignment>) => {
        const response = await api.post<ApiResponse<Assignment>>('/academic/assignments', data);
        return response.data;
    },

    deleteAssignment: async (id: string) => {
        const response = await api.delete<ApiResponse<any>>(`/academic/assignments/${id}`);
        return response.data;
    },

    updateAssignment: async (id: string, data: Partial<Assignment>) => {
        const response = await api.put<ApiResponse<Assignment>>(`/academic/assignments/${id}`, data);
        return response.data;
    },

    // Results
    getResults: async (studentId: string) => {
        const response = await api.get<ApiResponse<Result[]>>(`/academic/results/${studentId}`);
        return response.data;
    },

    createResult: async (data: Partial<Result>) => {
        const response = await api.post<ApiResponse<Result>>('/academic/results', data);
        return response.data;
    },

    bulkCreateResults: async (data: Partial<Result>[]) => {
        const response = await api.post<ApiResponse<Result[]>>('/academic/results/bulk', data);
        return response.data;
    },

    // Timetable
    getTimetable: async (classId: string, section: string) => {
        const response = await api.get<ApiResponse<Timetable[]>>(`/academic/timetable?classId=${classId}&section=${section}`);
        return response.data;
    },

    updateTimetable: async (data: Partial<Timetable>) => {
        const response = await api.post<ApiResponse<Timetable>>('/academic/timetable', data);
        return response.data;
    },

    // Materials
    getMaterials: async (classId: string, subject?: string) => {
        const url = subject
            ? `/academic/materials?classId=${classId}&subject=${subject}`
            : `/academic/materials?classId=${classId}`;
        const response = await api.get<ApiResponse<Material[]>>(url);
        return response.data;
    },

    getTeacherMaterials: async () => {
        const response = await api.get<ApiResponse<Material[]>>('/academic/materials');
        return response.data;
    },

    uploadMaterial: async (data: Partial<Material>) => {
        const response = await api.post<ApiResponse<Material>>('/academic/materials', data);
        return response.data;
    },

    deleteMaterial: async (id: string) => {
        const response = await api.delete<ApiResponse<any>>(`/academic/materials/${id}`);
        return response.data;
    },

    // Calendar / Events
    getEvents: async (academicYear?: string) => {
        const url = academicYear ? `/academic/events?academicYear=${academicYear}` : '/academic/events';
        const response = await api.get<ApiResponse<CalendarEvent[]>>(url);
        return response.data;
    },

    createEvent: async (data: Partial<CalendarEvent>) => {
        const response = await api.post<ApiResponse<CalendarEvent>>('/academic/events', data);
        return response.data;
    },

    deleteEvent: async (id: string) => {
        const response = await api.delete<ApiResponse<any>>(`/academic/events/${id}`);
        return response.data;
    },
};

export default academicService;
