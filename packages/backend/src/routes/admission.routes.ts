import { Router } from 'express';
import { AdmissionController } from '../controllers/admission.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

// Public route for new applications (online admission)
router.post('/apply', AdmissionController.createApplication);

// Protected routes for management
router.get('/', protect, authorize(UserRole.PRINCIPAL), AdmissionController.getApplications);
router.patch('/:id/status', protect, authorize(UserRole.PRINCIPAL), AdmissionController.updateStatus);

export default router;
