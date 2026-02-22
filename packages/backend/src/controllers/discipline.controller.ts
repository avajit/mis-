import { Request, Response } from 'express';
import { DisciplineService } from '../services/discipline.service';
import { asyncHandler } from '../utils/asyncHandler';

export class DisciplineController {
    /**
     * POST /api/discipline
     * Create a new discipline record
     */
    static create = asyncHandler(async (req: Request, res: Response) => {
        const record = await DisciplineService.create(req.body, req);

        res.status(201).json({
            success: true,
            statusCode: 201,
            message: 'Discipline record created successfully',
            data: record,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * GET /api/discipline
     * Get all discipline records (paginated, filtered)
     */
    static getAll = asyncHandler(async (req: Request, res: Response) => {
        const result = await DisciplineService.getAll({
            student: req.query.student as string,
            teacher: req.query.teacher as string,
            type: req.query.type as any,
            severity: req.query.severity as any,
            resolved: req.query.resolved !== undefined ? req.query.resolved === 'true' : undefined,
            startDate: req.query.startDate as string,
            endDate: req.query.endDate as string,
            page: req.query.page ? parseInt(req.query.page as string) : undefined,
            limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
            sortBy: req.query.sortBy as string,
            sortOrder: req.query.sortOrder as 'asc' | 'desc',
        });

        res.status(200).json({
            success: true,
            statusCode: 200,
            ...result,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * GET /api/discipline/stats
     * Get aggregated discipline statistics
     */
    static getStats = asyncHandler(async (_req: Request, res: Response) => {
        const stats = await DisciplineService.getStats();

        res.status(200).json({
            success: true,
            statusCode: 200,
            data: stats,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * GET /api/discipline/student/:studentId
     * Get discipline records for a specific student
     */
    static getByStudent = asyncHandler(async (req: Request, res: Response) => {
        const page = req.query.page ? parseInt(req.query.page as string) : 1;
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;

        const result = await DisciplineService.getByStudent(
            req.params.studentId,
            page,
            limit
        );

        res.status(200).json({
            success: true,
            statusCode: 200,
            ...result,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * GET /api/discipline/:id
     * Get a single discipline record
     */
    static getById = asyncHandler(async (req: Request, res: Response) => {
        const record = await DisciplineService.getById(req.params.id);

        res.status(200).json({
            success: true,
            statusCode: 200,
            data: record,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * PUT /api/discipline/:id
     * Update a discipline record
     */
    static update = asyncHandler(async (req: Request, res: Response) => {
        const record = await DisciplineService.update(req.params.id, req.body, req);

        res.status(200).json({
            success: true,
            statusCode: 200,
            message: 'Discipline record updated successfully',
            data: record,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * PATCH /api/discipline/:id/resolve
     * Mark a discipline record as resolved
     */
    static resolve = asyncHandler(async (req: Request, res: Response) => {
        const record = await DisciplineService.resolve(
            req.params.id,
            req.body.remarks,
            req
        );

        res.status(200).json({
            success: true,
            statusCode: 200,
            message: 'Discipline record resolved successfully',
            data: record,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * DELETE /api/discipline/:id
     * Delete a discipline record
     */
    static delete = asyncHandler(async (req: Request, res: Response) => {
        await DisciplineService.delete(req.params.id, req);

        res.status(200).json({
            success: true,
            statusCode: 200,
            message: 'Discipline record deleted successfully',
            timestamp: new Date().toISOString(),
        });
    });
}

export default DisciplineController;
