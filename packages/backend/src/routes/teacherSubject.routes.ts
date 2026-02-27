import { Router } from 'express';
import TeacherController from '../controllers/teacher.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

// Re-using TeacherController methods as these are often linked in this system
router.get('/', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), (req, res, next) => {
    req.params.id = req.query.teacherId as string || (req as any).user._id;
    TeacherController.getTeacherClasses(req, res, next);
});
router.post('/', authorize(UserRole.PRINCIPAL), TeacherController.assignClass);
router.delete('/:id', authorize(UserRole.PRINCIPAL), TeacherController.removeClass);

export default router;
