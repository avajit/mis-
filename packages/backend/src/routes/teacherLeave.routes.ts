import { Router } from 'express';
import { LeaveController } from '../controllers/leave.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

router.post('/', authorize(UserRole.TEACHER), LeaveController.applyLeave);
router.get('/', authorize(UserRole.PRINCIPAL), LeaveController.getAllLeaves);
router.get('/history', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), LeaveController.getLeaveHistory);
router.put('/:id/approve', authorize(UserRole.PRINCIPAL), LeaveController.approveLeave);
router.put('/:id/reject', authorize(UserRole.PRINCIPAL), LeaveController.rejectLeave);

export default router;
