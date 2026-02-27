import { Router } from 'express';
import { AcademicController } from '../controllers/academic.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

router.post('/', authorize(UserRole.TEACHER), AcademicController.createAssignment);
router.get('/', authorize(UserRole.TEACHER), AcademicController.getAssignments);
router.get('/class/:classId', authorize(UserRole.TEACHER, UserRole.STUDENT), AcademicController.getAssignments);
router.put('/:id', authorize(UserRole.TEACHER), AcademicController.updateAssignment);
router.delete('/:id', authorize(UserRole.TEACHER), AcademicController.deleteAssignment);

export default router;
