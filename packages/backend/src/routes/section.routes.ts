import { Router } from 'express';
import ClassController from '../controllers/class.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

router.put('/:sectionId',
    authorize(UserRole.PRINCIPAL),
    ClassController.updateSection
);

router.delete('/:sectionId',
    authorize(UserRole.PRINCIPAL),
    ClassController.deleteSection
);

router.get('/:sectionId/students',
    authorize(UserRole.PRINCIPAL, UserRole.TEACHER),
    ClassController.getSectionStudents
);

export default router;
