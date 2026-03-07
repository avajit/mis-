import api from './api';
import { ApiResponse, FeeStructure, FeePayment } from '../types/user.types';

export const feeService = {
    // Fee Structure
    getFeeStructures: async (params?: any) => {
        const response = await api.get<ApiResponse<FeeStructure[]>>('/fees', { params });
        return response.data;
    },

    createFeeStructure: async (data: any) => {
        const response = await api.post<ApiResponse<FeeStructure>>('/fees', data);
        return response.data;
    },

    updateFeeStructure: async (id: string, data: any) => {
        const response = await api.put<ApiResponse<FeeStructure>>(`/fees/${id}`, data);
        return response.data;
    },

    deleteFeeStructure: async (id: string) => {
        const response = await api.delete<ApiResponse<any>>(`/fees/${id}`);
        return response.data;
    },

    // Assignments
    assignFeesToStudent: async (studentId: string, feeStructureIds: string[]) => {
        const response = await api.post<ApiResponse<FeePayment[]>>(`/fees/assign/student/${studentId}`, { feeStructureIds });
        return response.data;
    },

    assignFeesToClass: async (classId: string, section?: string) => {
        const response = await api.post<ApiResponse<FeePayment[]>>(`/fees/assign/class/${classId}`, { section });
        return response.data;
    },

    // Payments
    getStudentFees: async (studentId: string) => {
        const response = await api.get<ApiResponse<FeePayment[]>>(`/fees/student/${studentId}`);
        return response.data;
    },

    recordPayment: async (paymentId: string, data: any) => {
        const response = await api.post<ApiResponse<FeePayment>>(`/fees/payment/${paymentId}`, data);
        return response.data;
    },

    // Reports & Stats
    getClassFeeReport: async (classId: string, academicYear: string) => {
        const response = await api.get<ApiResponse<any>>(`/fees/report/class/${classId}`, { params: { academicYear } });
        return response.data;
    },

    getOverdueFees: async () => {
        const response = await api.get<ApiResponse<FeePayment[]>>('/fees/overdue');
        return response.data;
    },

    getDashboardStats: async () => {
        const response = await api.get<ApiResponse<any>>('/fees/stats');
        return response.data;
    },
};

export default feeService;
