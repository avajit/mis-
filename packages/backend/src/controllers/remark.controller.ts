import { Request, Response } from 'express';
import { RemarkService } from '../services/remark.service';
import { asyncHandler } from '../utils/asyncHandler';

export class RemarkController {
    static addRemark = asyncHandler(async (req: Request, res: Response) => {
        const remark = await RemarkService.addRemark(req.body, req);
        res.status(201).json({ success: true, data: remark });
    });

    static getStudentRemarks = asyncHandler(async (req: Request, res: Response) => {
        const remarks = await RemarkService.getStudentRemarks(req.params.studentId);
        res.status(200).json({ success: true, data: remarks });
    });

    static deleteRemark = asyncHandler(async (req: Request, res: Response) => {
        await RemarkService.deleteRemark(req.params.id, (req as any).user._id);
        res.status(200).json({ success: true, message: 'Remark deleted successfully' });
    });
}
