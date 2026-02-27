import { Request, Response } from 'express';
import { LeaveService } from '../services/leave.service';
import { asyncHandler } from '../utils/asyncHandler';
import { LeaveStatus } from '../types';

export class LeaveController {
    static applyLeave = asyncHandler(async (req: Request, res: Response) => {
        const leave = await LeaveService.applyLeave(req.body, req);
        res.status(201).json({ success: true, data: leave });
    });

    static getAllLeaves = asyncHandler(async (req: Request, res: Response) => {
        const filter: any = { ...req.query };
        if (filter.teacherId) {
            filter.teacher = filter.teacherId;
            delete filter.teacherId;
        }
        const leaves = await LeaveService.getAllLeaves(filter);
        res.status(200).json({ success: true, data: leaves });
    });

    static getLeaveHistory = asyncHandler(async (req: Request, res: Response) => {
        const history = await LeaveService.getLeaveHistory(req.query.teacherId as string || (req as any).user._id);
        res.status(200).json({ success: true, data: history });
    });

    static approveLeave = asyncHandler(async (req: Request, res: Response) => {
        const leave = await LeaveService.updateLeaveStatus(req.params.id, LeaveStatus.APPROVED, req.body.remarks, req);
        res.status(200).json({ success: true, data: leave });
    });

    static rejectLeave = asyncHandler(async (req: Request, res: Response) => {
        const leave = await LeaveService.updateLeaveStatus(req.params.id, LeaveStatus.REJECTED, req.body.remarks, req);
        res.status(200).json({ success: true, data: leave });
    });
}
