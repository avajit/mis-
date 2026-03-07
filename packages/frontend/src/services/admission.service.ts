import api from './api';
import { ApiResponse } from '../types/user.types';

export enum AdmissionStatus {
    PENDING = 'pending',
    SHORTLISTED = 'shortlisted',
    REJECTED = 'rejected',
    ADMITTED = 'admitted',
    WITHDRAWN = 'withdrawn'
}

export interface Admission {
    _id: string;
    applicationId: string;
    fullName: string;
    dateOfBirth: string;
    gender: string;
    email: string;
    phone: string;
    parentName: string;
    gradeApplied: string;
    status: AdmissionStatus;
    createdAt: string;
}

export const admissionService = {
    getApplications: async (filters: any = {}) => {
        const response = await api.get<ApiResponse<Admission[]>>('/admissions', { params: filters });
        return response.data;
    },

    updateStatus: async (id: string, status: AdmissionStatus, remarks?: string) => {
        const response = await api.patch<ApiResponse<Admission>>(`/admissions/${id}/status`, { status, remarks });
        return response.data;
    },

    apply: async (data: any) => {
        const response = await api.post<ApiResponse<Admission>>('/admissions/apply', data);
        return response.data;
    }
};

export default admissionService;
