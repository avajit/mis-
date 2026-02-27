import { Router } from 'express';
import TeacherController from '../controllers/teacher.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

router.get('/:id', authorize(UserRole.TEACHER, UserRole.PRINCIPAL), TeacherController.getDashboardSummary);

export default router;
