import { Router } from 'express';
import { ReportCardController } from '../controllers/reportCard.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

// Student routes (View & Download)
router.get(
    '/student/:studentId',
    protect,
    ReportCardController.getStudentReports
);

router.get(
    '/:id/pdf',
    protect,
    ReportCardController.downloadPDF
);

// Management routes (Principal & Teacher)
router.post(
    '/generate',
    protect,
    authorize(UserRole.PRINCIPAL, UserRole.TEACHER),
    ReportCardController.generate
);

router.put(
    '/:id/status',
    protect,
    authorize(UserRole.PRINCIPAL, UserRole.TEACHER),
    ReportCardController.updateStatus
);

export default router;
