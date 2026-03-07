import api from './api';
import { Class, ApiResponse } from '../types/user.types';

export const classService = {
  getAllClasses: async (academicYear?: string): Promise<ApiResponse<Class[]>> => {
    const response = await api.get('/classes', { params: { academicYear } });
    return response.data;
  },

  getClassesForDropdown: async (): Promise<ApiResponse<Array<{
    _id: string;
    label: string;
    className: string;
    sections: string[];
    academicYear: string;
  }>>> => {
    const response = await api.get('/classes/dropdown');
    return response.data;
  },

  getClassById: async (id: string): Promise<ApiResponse<Class>> => {
    const response = await api.get(`/classes/${id}`);
    return response.data;
  },

  getClassStats: async (id: string): Promise<ApiResponse<{
    totalStudents: number;
    sectionCount: number;
    subjectCount: number;
    classTeacher?: any;
    attendancePercentage: number;
  }>> => {
    const response = await api.get(`/classes/${id}/stats`);
    return response.data;
  },

  createClass: async (data: {
    className: string;
    classTeacher: string;
    academicYear: string;
    roomNumber?: string;
    capacity?: number;
  }): Promise<ApiResponse<Class>> => {
    const response = await api.post('/classes', data);
    return response.data;
  },

  updateClass: async (id: string, data: Partial<Class>): Promise<ApiResponse<Class>> => {
    const response = await api.put(`/classes/${id}`, data);
    return response.data;
  },

  deleteClass: async (id: string): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/classes/${id}`);
    return response.data;
  },

  // Section Management
  getSections: async (id: string): Promise<ApiResponse<any[]>> => {
    const response = await api.get(`/classes/${id}/sections`);
    return response.data;
  },

  createSection: async (classId: string, data: any): Promise<ApiResponse<any>> => {
    const response = await api.post(`/classes/${classId}/sections`, data);
    return response.data;
  },

  updateSection: async (sectionId: string, data: any): Promise<ApiResponse<any>> => {
    const response = await api.put(`/sections/${sectionId}`, data);
    return response.data;
  },

  deleteSection: async (sectionId: string): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/sections/${sectionId}`);
    return response.data;
  },

  // Teacher Assignment
  assignClassTeacher: async (id: string, teacherId: string): Promise<ApiResponse<any>> => {
    const response = await api.post(`/classes/${id}/assign-class-teacher`, { teacherId });
    return response.data;
  },

  removeClassTeacher: async (id: string): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/classes/${id}/remove-class-teacher`);
    return response.data;
  },

  getClassTeacher: async (id: string): Promise<ApiResponse<any>> => {
    const response = await api.get(`/classes/${id}/class-teacher`);
    return response.data;
  },

  // Subject Mapping
  getClassSubjects: async (id: string): Promise<ApiResponse<any[]>> => {
    const response = await api.get(`/classes/${id}/subjects`);
    return response.data;
  },

  assignSubjectToClass: async (data: any): Promise<ApiResponse<any>> => {
    const response = await api.post('/class-subjects', data);
    return response.data;
  },

  removeSubject: async (id: string): Promise<ApiResponse<void>> => {
    const response = await api.delete(`/class-subjects/${id}`);
    return response.data;
  },

  // Students
  getSectionStudents: async (sectionId: string): Promise<ApiResponse<any[]>> => {
    const response = await api.get(`/sections/${sectionId}/students`);
    return response.data;
  },

  getClassStudents: async (id: string): Promise<ApiResponse<any[]>> => {
    const response = await api.get(`/classes/${id}/students`);
    return response.data;
  },
};
