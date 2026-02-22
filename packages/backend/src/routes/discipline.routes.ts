import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.middleware';
import { DisciplineController } from '../controllers/discipline.controller';
import { UserRole } from '../types';

const router = Router();

// All routes require authentication
router.use(protect);

// GET /api/discipline/stats — Principal only
router.get(
  '/stats',
  authorize(UserRole.PRINCIPAL),
  DisciplineController.getStats
);

// GET /api/discipline/student/:studentId — Principal, Teacher, or the Student themselves
router.get(
  '/student/:studentId',
  authorize(UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT),
  DisciplineController.getByStudent
);

// POST /api/discipline — Principal or Teacher
router.post(
  '/',
  authorize(UserRole.PRINCIPAL, UserRole.TEACHER),
  DisciplineController.create
);

// GET /api/discipline — Principal or Teacher
router.get(
  '/',
  authorize(UserRole.PRINCIPAL, UserRole.TEACHER),
  DisciplineController.getAll
);

// GET /api/discipline/:id — Principal or Teacher
router.get(
  '/:id',
  authorize(UserRole.PRINCIPAL, UserRole.TEACHER),
  DisciplineController.getById
);

// PUT /api/discipline/:id — Principal or Teacher
router.put(
  '/:id',
  authorize(UserRole.PRINCIPAL, UserRole.TEACHER),
  DisciplineController.update
);

// PATCH /api/discipline/:id/resolve — Principal only
router.patch(
  '/:id/resolve',
  authorize(UserRole.PRINCIPAL),
  DisciplineController.resolve
);

// DELETE /api/discipline/:id — Principal only
router.delete(
  '/:id',
  authorize(UserRole.PRINCIPAL),
  DisciplineController.delete
);

export default router;
