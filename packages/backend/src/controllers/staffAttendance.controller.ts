import { Request, Response } from 'express';
import { StaffAttendanceService } from '../services/staffAttendance.service';
import { asyncHandler } from '../utils/asyncHandler';

export class StaffAttendanceController {
    static markAttendance = asyncHandler(async (req: Request, res: Response) => {
        const attendance = await StaffAttendanceService.markAttendance(req.body, req);
        res.status(200).json({ success: true, data: attendance });
    });

    static getAttendance = asyncHandler(async (req: Request, res: Response) => {
        const { teacherId, startDate, endDate } = req.query;
        const attendance = await StaffAttendanceService.getAttendance(
            teacherId as string,
            startDate ? new Date(startDate as string) : undefined,
            endDate ? new Date(endDate as string) : undefined
        );
        res.status(200).json({ success: true, data: attendance });
    });

    static getStats = asyncHandler(async (req: Request, res: Response) => {
        const stats = await StaffAttendanceService.getStats(req.params.teacherId);
        res.status(200).json({ success: true, data: stats });
    });

    static getTodaySummary = asyncHandler(async (_req: Request, res: Response) => {
        const summary = await StaffAttendanceService.getTodaySummary();
        res.status(200).json({ success: true, data: summary });
    });
}
