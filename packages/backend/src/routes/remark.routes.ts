import { Router } from 'express';
import { RemarkController } from '../controllers/remark.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

router.post('/', authorize(UserRole.TEACHER), RemarkController.addRemark);
router.get('/student/:studentId', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), RemarkController.getStudentRemarks);
router.delete('/:id', authorize(UserRole.TEACHER), RemarkController.deleteRemark);

export default router;
