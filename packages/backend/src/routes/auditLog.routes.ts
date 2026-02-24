import { Router } from 'express';
import { AuditLogController } from '../controllers/auditLog.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

// All audit log routes are restricted to Principals
router.use(protect);
router.use(authorize(UserRole.PRINCIPAL));

router.get('/', AuditLogController.getAllLogs);
router.get('/:id', AuditLogController.getById);

export default router;
