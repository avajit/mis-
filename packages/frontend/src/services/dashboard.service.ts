import api from './api';
import { ApiResponse } from '../types/user.types';

export interface DashboardStats {
    stats: {
        totalStudents: number;
        totalTeachers: number;
        totalClasses: number;
        monthlyRevenue: number;
        todayAttendanceRate: number;
        assignedClassesCount?: number;
        todayClasses?: number;
        classAverage?: number;
    };
}

export const dashboardService = {
    /**
     * Get dashboard stats based on user role
     */
    getDashboardStats: async () => {
        const response = await api.get<ApiResponse<DashboardStats>>('/dashboard/stats');
        return response.data;
    }
};

export default dashboardService;
