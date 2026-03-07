import { Request, Response } from 'express';
import { FeeService } from '../services/fee.service';
import { asyncHandler } from '../utils/asyncHandler';

export class FeeController {
    /**
     * FEE STRUCTURE MANAGEMENT
     */
    static createFeeStructure = asyncHandler(async (req: Request, res: Response) => {
        const feeStructure = await FeeService.createFeeStructure(req.body, req);
        res.status(201).json({
            success: true,
            statusCode: 201,
            data: feeStructure,
            timestamp: new Date().toISOString(),
        });
    });

    static getFeeStructures = asyncHandler(async (req: Request, res: Response) => {
        const feeStructures = await FeeService.getFeeStructures(req.query);
        res.status(200).json({
            success: true,
            statusCode: 200,
            count: feeStructures.length,
            data: feeStructures,
            timestamp: new Date().toISOString(),
        });
    });

    static updateFeeStructure = asyncHandler(async (req: Request, res: Response) => {
        const feeStructure = await FeeService.updateFeeStructure(req.params.id, req.body, req);
        res.status(200).json({
            success: true,
            statusCode: 200,
            data: feeStructure,
            timestamp: new Date().toISOString(),
        });
    });

    static deleteFeeStructure = asyncHandler(async (req: Request, res: Response) => {
        await FeeService.deleteFeeStructure(req.params.id, req);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: 'Fee structure deleted successfully',
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * FEE ASSIGNMENT
     */
    static assignFeesToStudent = asyncHandler(async (req: Request, res: Response) => {
        const { feeStructureIds } = req.body;
        const payments = await FeeService.assignFeesToStudent(req.params.studentId, feeStructureIds);
        res.status(201).json({
            success: true,
            statusCode: 201,
            count: payments.length,
            data: payments,
            timestamp: new Date().toISOString(),
        });
    });

    static assignFeesToClass = asyncHandler(async (req: Request, res: Response) => {
        const { section } = req.body;
        const payments = await FeeService.assignFeesToClass(req.params.classId, section);
        res.status(201).json({
            success: true,
            statusCode: 201,
            count: payments.length,
            data: payments,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * FEE PAYMENTS & REPORTS
     */
    static recordPayment = asyncHandler(async (req: Request, res: Response) => {
        const payment = await FeeService.recordPayment(req.params.paymentId, req.body, req);
        res.status(200).json({
            success: true,
            statusCode: 200,
            data: payment,
            timestamp: new Date().toISOString(),
        });
    });

    static getStudentFees = asyncHandler(async (req: Request, res: Response) => {
        const fees = await FeeService.getStudentFees(req.params.studentId);
        res.status(200).json({
            success: true,
            statusCode: 200,
            count: fees.length,
            data: fees,
            timestamp: new Date().toISOString(),
        });
    });

    static getClassFeeReport = asyncHandler(async (req: Request, res: Response) => {
        const { academicYear } = req.query;
        const report = await FeeService.getClassFeeReport(req.params.classId, academicYear as string);
        res.status(200).json({
            success: true,
            statusCode: 200,
            data: report,
            timestamp: new Date().toISOString(),
        });
    });

    static getOverdueFees = asyncHandler(async (_req: Request, res: Response) => {
        const overdue = await FeeService.getOverdueFees();
        res.status(200).json({
            success: true,
            statusCode: 200,
            count: overdue.length,
            data: overdue,
            timestamp: new Date().toISOString(),
        });
    });

    static getDashboardStats = asyncHandler(async (_req: Request, res: Response) => {
        const stats = await FeeService.getDashboardStats();
        res.status(200).json({
            success: true,
            statusCode: 200,
            data: stats,
            timestamp: new Date().toISOString(),
        });
    });
}

export default FeeController;
