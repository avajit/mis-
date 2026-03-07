import { Router } from 'express';
import FeeController from '../controllers/fee.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

// All routes require authentication
router.use(protect);

/**
 * FEE STRUCTURE ROUTES (Principal only)
 */
router.get('/',
    authorize(UserRole.PRINCIPAL, UserRole.TEACHER),
    FeeController.getFeeStructures
);

router.post('/',
    authorize(UserRole.PRINCIPAL),
    FeeController.createFeeStructure
);

router.put('/:id',
    authorize(UserRole.PRINCIPAL),
    FeeController.updateFeeStructure
);

router.delete('/:id',
    authorize(UserRole.PRINCIPAL),
    FeeController.deleteFeeStructure
);

/**
 * FEE ASSIGNMENT ROUTES
 */
router.post('/assign/student/:studentId',
    authorize(UserRole.PRINCIPAL),
    FeeController.assignFeesToStudent
);

router.post('/assign/class/:classId',
    authorize(UserRole.PRINCIPAL),
    FeeController.assignFeesToClass
);

/**
 * FEE PAYMENTS & REPORTS
 */
router.get('/student/:studentId',
    authorize(UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT),
    FeeController.getStudentFees
);

router.post('/payment/:paymentId',
    authorize(UserRole.PRINCIPAL),
    FeeController.recordPayment
);

router.get('/report/class/:classId',
    authorize(UserRole.PRINCIPAL),
    FeeController.getClassFeeReport
);

router.get('/overdue',
    authorize(UserRole.PRINCIPAL),
    FeeController.getOverdueFees
);

router.get('/stats',
    authorize(UserRole.PRINCIPAL),
    FeeController.getDashboardStats
);

export default router;
