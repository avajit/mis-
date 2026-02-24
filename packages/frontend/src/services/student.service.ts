import api from './api';
import { Student, ApiResponse } from '../types/user.types';

export const studentService = {
  getAllStudents: async (params?: {
    class?: string;
    section?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Student[]>> => {
    const response = await api.get('/students', { params });
    return response.data;
  },

  searchStudents: async (query: string, filters?: {
    class?: string;
    section?: string;
  }): Promise<ApiResponse<Student[]>> => {
    const response = await api.get('/students/search', {
      params: { query, ...filters },
    });
    return response.data;
  },

  getStudentById: async (id: string): Promise<ApiResponse<{
    student: Student;
    attendanceStats: any;
    recentAttendance: any[];
    disciplineRecords: any[];
  }>> => {
    const response = await api.get(`/students/${id}`);
    return response.data;
  },

  getStudentsByClass: async (classId: string, section: string): Promise<ApiResponse<Student[]>> => {
    const response = await api.get(`/students/class/${classId}/${section}`);
    return response.data;
  },

  updateStudent: async (id: string, data: Partial<Student>): Promise<ApiResponse<Student>> => {
    const response = await api.put(`/students/${id}`, data);
    return response.data;
  },

  uploadProfilePicture: async (id: string, profilePictureUrl: string): Promise<ApiResponse<{ profilePicture: string }>> => {
    const response = await api.patch(`/students/${id}/profile-picture`, { profilePictureUrl });
    return response.data;
  },

  createStudent: async (data: any): Promise<ApiResponse<Student>> => {
    const response = await api.post('/students', data);
    return response.data;
  },

  deleteStudent: async (id: string): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/students/${id}`);
    return response.data;
  },

  transferStudent: async (id: string, data: { newClassId: string; newSection: string; newRollNumber: number }): Promise<ApiResponse<Student>> => {
    const response = await api.post(`/students/${id}/transfer`, data);
    return response.data;
  },

  getAttendanceReport: async (id: string): Promise<any> => {
    const response = await api.get(`/students/${id}/attendance-report`);
    return response.data;
  },

  getSubjects: async (id: string): Promise<ApiResponse<string[]>> => {
    const response = await api.get(`/students/${id}/subjects`);
    return response.data;
  },

  updateSubjects: async (id: string, subjects: string[]): Promise<ApiResponse<string[]>> => {
    const response = await api.patch(`/students/${id}/subjects`, { subjects });
    return response.data;
  },

  getDocuments: async (id: string): Promise<ApiResponse<any[]>> => {
    const response = await api.get(`/students/${id}/documents`);
    return response.data;
  },

  uploadDocument: async (id: string, data: { name: string; url: string; type: string }): Promise<ApiResponse<any[]>> => {
    const response = await api.post(`/students/${id}/documents`, data);
    return response.data;
  },

  deleteDocument: async (id: string, docId: string): Promise<ApiResponse<any[]>> => {
    const response = await api.delete(`/students/${id}/documents/${docId}`);
    return response.data;
  },
};
