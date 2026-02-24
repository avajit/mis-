import { Request, Response } from 'express';
import { AuditLog } from '../models/AuditLog.model';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';

export class AuditLogController {
    /**
     * GET /api/audit-logs
     * Get all audit logs with pagination and filtering
     */
    static getAllLogs = asyncHandler(async (req: Request, res: Response) => {
        const {
            page = '1',
            limit = '20',
            userEmail,
            event,
            resource,
            startDate,
            endDate
        } = req.query;

        const query: any = {};

        if (userEmail) {
            query.userEmail = { $regex: userEmail as string, $options: 'i' };
        }

        if (event) {
            query.event = event;
        }

        if (resource) {
            query.resource = resource;
        }

        if (startDate || endDate) {
            query.timestamp = {};
            if (startDate) query.timestamp.$gte = new Date(startDate as string);
            if (endDate) query.timestamp.$lte = new Date(endDate as string);
        }

        const pageNum = parseInt(page as string);
        const limitNum = parseInt(limit as string);
        const skip = (pageNum - 1) * limitNum;

        const [logs, total] = await Promise.all([
            AuditLog.find(query)
                .sort({ timestamp: -1 })
                .skip(skip)
                .limit(limitNum)
                .populate('user', 'fullName email role'),
            AuditLog.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            statusCode: 200,
            data: logs,
            meta: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
                hasNext: pageNum < Math.ceil(total / limitNum),
                hasPrev: pageNum > 1
            },
            timestamp: new Date().toISOString()
        });
    });

    /**
     * GET /api/audit-logs/:id
     * Get a single audit log by ID
     */
    static getById = asyncHandler(async (req: Request, res: Response) => {
        const log = await AuditLog.findById(req.params.id).populate('user', 'fullName email role');

        if (!log) {
            throw new ApiError(404, 'Audit log not found');
        }

        res.status(200).json({
            success: true,
            statusCode: 200,
            data: log,
            timestamp: new Date().toISOString()
        });
    });
}
