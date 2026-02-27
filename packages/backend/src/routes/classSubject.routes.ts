import { Router } from 'express';
import ClassController from '../controllers/class.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

router.post('/',
    authorize(UserRole.PRINCIPAL),
    ClassController.assignSubjectToClass
);

router.delete('/:id',
    authorize(UserRole.PRINCIPAL),
    ClassController.removeSubject
);

export default router;
