import { Request, Response } from 'express';
import { NotificationService } from '../services/notification.service';
import { asyncHandler } from '../utils/asyncHandler';

export class NotificationController {
    /**
     * POST /api/notifications
     * Create a notification (announcements by Principal/Teacher)
     */
    static create = asyncHandler(async (req: Request, res: Response) => {
        const notification = await NotificationService.create(req.body);

        res.status(201).json({
            success: true,
            statusCode: 201,
            message: 'Notification created successfully',
            data: notification,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * POST /api/notifications/broadcast
     * Broadcast a notification to all active users (Principal only)
     */
    static broadcast = asyncHandler(async (req: Request, res: Response) => {
        const { title, message, priority, type } = req.body;

        const count = await NotificationService.broadcastToAll({
            title,
            message,
            priority: priority || 'medium',
            type: type || 'announcement'
        });

        res.status(201).json({
            success: true,
            statusCode: 201,
            message: `Notification broadcast to ${count} users successfully`,
            data: { broadcastCount: count },
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * GET /api/notifications
     * Get the current user's notifications
     */
    static getAll = asyncHandler(async (req: Request, res: Response) => {
        const userId = (req as any).user._id.toString();

        const result = await NotificationService.getByRecipient(userId, {
            read: req.query.read !== undefined ? req.query.read === 'true' : undefined,
            type: req.query.type as any,
            priority: req.query.priority as any,
            page: req.query.page ? parseInt(req.query.page as string) : undefined,
            limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        });

        res.status(200).json({
            success: true,
            statusCode: 200,
            ...result,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * GET /api/notifications/unread-count
     * Get the count of unread notifications for the current user
     */
    static getUnreadCount = asyncHandler(async (req: Request, res: Response) => {
        const userId = (req as any).user._id.toString();
        const count = await NotificationService.getUnreadCount(userId);

        res.status(200).json({
            success: true,
            statusCode: 200,
            data: { count },
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * GET /api/notifications/:id
     * Get a single notification
     */
    static getById = asyncHandler(async (req: Request, res: Response) => {
        const userId = (req as any).user._id.toString();
        const notification = await NotificationService.getById(req.params.id, userId);

        res.status(200).json({
            success: true,
            statusCode: 200,
            data: notification,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * PATCH /api/notifications/:id/read
     * Mark a notification as read
     */
    static markAsRead = asyncHandler(async (req: Request, res: Response) => {
        const userId = (req as any).user._id.toString();
        const notification = await NotificationService.markAsRead(req.params.id, userId);

        res.status(200).json({
            success: true,
            statusCode: 200,
            message: 'Notification marked as read',
            data: notification,
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * PATCH /api/notifications/read-all
     * Mark all notifications as read for the current user
     */
    static markAllAsRead = asyncHandler(async (req: Request, res: Response) => {
        const userId = (req as any).user._id.toString();
        const count = await NotificationService.markAllAsRead(userId);

        res.status(200).json({
            success: true,
            statusCode: 200,
            message: `${count} notifications marked as read`,
            data: { modifiedCount: count },
            timestamp: new Date().toISOString(),
        });
    });

    /**
     * DELETE /api/notifications/:id
     * Delete a notification
     */
    static delete = asyncHandler(async (req: Request, res: Response) => {
        const userId = (req as any).user._id.toString();
        await NotificationService.delete(req.params.id, userId);

        res.status(200).json({
            success: true,
            statusCode: 200,
            message: 'Notification deleted successfully',
            timestamp: new Date().toISOString(),
        });
    });
}

export default NotificationController;
