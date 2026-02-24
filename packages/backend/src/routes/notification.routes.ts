import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.middleware';
import { NotificationController } from '../controllers/notification.controller';
import { UserRole } from '../types';

const router = Router();

// All routes require authentication
router.use(protect);

// GET /api/notifications/unread-count — Any authenticated user
router.get('/unread-count', NotificationController.getUnreadCount);

// POST /api/notifications/broadcast - Principal only
router.post('/broadcast', authorize(UserRole.PRINCIPAL), NotificationController.broadcast);

// PATCH /api/notifications/read-all — Any authenticated user
router.patch('/read-all', NotificationController.markAllAsRead);

// POST /api/notifications — Principal or Teacher (for announcements)
router.post(
  '/',
  authorize(UserRole.PRINCIPAL, UserRole.TEACHER),
  NotificationController.create
);

// GET /api/notifications — Any authenticated user (own notifications)
router.get('/', NotificationController.getAll);

// GET /api/notifications/:id — Any authenticated user (own notification)
router.get('/:id', NotificationController.getById);

// PATCH /api/notifications/:id/read — Any authenticated user
router.patch('/:id/read', NotificationController.markAsRead);

// DELETE /api/notifications/:id — Any authenticated user (own notification)
router.delete('/:id', NotificationController.delete);

export default router;
