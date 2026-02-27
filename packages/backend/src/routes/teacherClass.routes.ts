import { Router } from 'express';
import TeacherController from '../controllers/teacher.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

router.get('/', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), TeacherController.getTeacherClasses);
router.post('/', authorize(UserRole.PRINCIPAL), TeacherController.assignClass);
router.delete('/:id', authorize(UserRole.PRINCIPAL), TeacherController.removeClass);

export default router;
