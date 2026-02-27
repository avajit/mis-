import { Router } from 'express';
import { MarksController } from '../controllers/marks.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

router.post('/', authorize(UserRole.TEACHER), MarksController.createMark);
router.put('/:id', authorize(UserRole.TEACHER), MarksController.updateMark);
router.get('/student/:studentId', authorize(UserRole.TEACHER, UserRole.STUDENT), MarksController.getStudentMarks);
router.get('/class/:classId', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), MarksController.getClassMarks);
router.get('/report/:studentId', authorize(UserRole.PRINCIPAL, UserRole.STUDENT), MarksController.getMarkReport);

export default router;
