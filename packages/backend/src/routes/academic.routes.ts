import express from 'express';
import { AcademicController } from '../controllers/academic.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = express.Router();

// All routes require authentication
router.use(protect);

/**
 * ASSIGNMENTS
 */
router.get('/assignments', AcademicController.getAssignments);
router.post('/assignments', authorize(UserRole.TEACHER, UserRole.PRINCIPAL), AcademicController.createAssignment);
router.put('/assignments/:id', authorize(UserRole.TEACHER, UserRole.PRINCIPAL), AcademicController.updateAssignment);
router.delete('/assignments/:id', authorize(UserRole.TEACHER, UserRole.PRINCIPAL), AcademicController.deleteAssignment);

/**
 * RESULTS
 */
router.get('/results/:studentId', AcademicController.getResults);
router.post('/results', authorize(UserRole.TEACHER, UserRole.PRINCIPAL), AcademicController.createResult);
router.post('/results/bulk', authorize(UserRole.TEACHER, UserRole.PRINCIPAL), AcademicController.bulkCreateResults);

/**
 * TIMETABLE
 */
router.get('/timetable', AcademicController.getTimetable);
router.post('/timetable', authorize(UserRole.TEACHER, UserRole.PRINCIPAL), AcademicController.updateTimetable);

/**
 * MATERIALS
 */
router.get('/materials', AcademicController.getMaterials);
router.post('/materials', authorize(UserRole.TEACHER, UserRole.PRINCIPAL), AcademicController.uploadMaterial);
router.delete('/materials/:id', authorize(UserRole.TEACHER, UserRole.PRINCIPAL), AcademicController.deleteMaterial);

/**
 * CALENDAR / EVENTS
 */
router.get('/events', AcademicController.getEvents);
router.post('/events', authorize(UserRole.PRINCIPAL), AcademicController.createEvent);
router.delete('/events/:id', authorize(UserRole.PRINCIPAL), AcademicController.deleteEvent);

export default router;
