import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';
import { Subject } from '../models/Subject.model';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';

const router = Router();

router.use(protect);

router.get('/',
    authorize(UserRole.PRINCIPAL, UserRole.TEACHER),
    asyncHandler(async (_req, res) => {
        const subjects = await Subject.find().sort({ name: 1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            data: subjects,
            timestamp: new Date().toISOString(),
        });
    })
);

router.post('/',
    authorize(UserRole.PRINCIPAL),
    asyncHandler(async (req, res) => {
        const { name, code, description } = req.body;
        const subject = await Subject.create({ name, code, description });
        res.status(201).json({
            success: true,
            statusCode: 201,
            data: subject,
            timestamp: new Date().toISOString(),
        });
    })
);

router.delete('/:id',
    authorize(UserRole.PRINCIPAL),
    asyncHandler(async (req, res) => {
        const subject = await Subject.findByIdAndDelete(req.params.id);
        if (!subject) throw new ApiError(404, 'Subject not found');
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: 'Subject deleted successfully',
            timestamp: new Date().toISOString(),
        });
    })
);

export default router;
