import { Request, Response } from 'express';
import { DashboardService } from '../services/dashboard.service';
import { UserRole } from '../types';
import { ApiError } from '../utils/ApiError';

export class DashboardController {
    /**
     * GET DASHBOARD DATA BASED ON ROLE
     */
    static async getDashboardStats(req: Request, res: Response) {
        const { role, id } = req.user!;

        let data;
        if (role === UserRole.PRINCIPAL) {
            data = await DashboardService.getPrincipalStats();
        } else if (role === UserRole.TEACHER) {
            data = await DashboardService.getTeacherStats(id);
        } else if (role === UserRole.STUDENT) {
            // Basic student stats can be added here or handled in separate student service
            data = { stats: { totalStudents: 1, attendanceRate: 95 } };
        } else {
            throw new ApiError(403, 'Unauthorized access to dashboard stats');
        }

        res.status(200).json({
            success: true,
            data
        });
    }
}
