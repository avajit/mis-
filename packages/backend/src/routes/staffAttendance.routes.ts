import { Router } from 'express';
import { StaffAttendanceController } from '../controllers/staffAttendance.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

router.post('/', authorize(UserRole.PRINCIPAL), StaffAttendanceController.markAttendance);
router.get('/', authorize(UserRole.PRINCIPAL), StaffAttendanceController.getAttendance);
router.get('/stats/:teacherId', authorize(UserRole.PRINCIPAL), StaffAttendanceController.getStats);
router.get('/today-summary', authorize(UserRole.PRINCIPAL), StaffAttendanceController.getTodaySummary);

export default router;
