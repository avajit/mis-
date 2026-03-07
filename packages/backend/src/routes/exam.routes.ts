import { Router } from 'express';
import { ExamController } from '../controllers/exam.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

// Management (Principal & Teacher)
router.post('/', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), ExamController.createExam);
router.post('/schedule', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), ExamController.createSchedule);
router.put('/:id/status', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), ExamController.updateStatus);
router.delete('/:id', authorize(UserRole.PRINCIPAL), ExamController.deleteExam);

// Retrieval
router.get('/', ExamController.getExams);
router.get('/timetable/:classId', ExamController.getClassTimetable);

export default router;
