import { Router } from 'express';
import TeacherController from '../controllers/teacher.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

router.get('/:teacherId', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), TeacherController.getFreeSlots);

export default router;
