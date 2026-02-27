import { Router } from 'express';
import { AcademicController } from '../controllers/academic.controller';
import TeacherController from '../controllers/teacher.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

router.get('/', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), AcademicController.getTimetable);
router.post('/', authorize(UserRole.PRINCIPAL), AcademicController.updateTimetable);
router.put('/:id', authorize(UserRole.PRINCIPAL), AcademicController.updateTimetable);
router.delete('/:id', authorize(UserRole.PRINCIPAL), AcademicController.deleteEvent); // Placeholder for period removal if mapped to events
router.get('/free-slots/:teacherId', authorize(UserRole.PRINCIPAL), TeacherController.getFreeSlots);

export default router;
