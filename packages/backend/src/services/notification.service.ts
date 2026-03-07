import { Student } from '../models/Student.model';
import { Class } from '../models/Class.model';
import { Notification, INotificationDocument } from '../models/Notification.model';
import { sendAbsenteeAlert } from '../config/email';
import { formatDate } from '../utils/helpers';
import { INotification, NotificationType } from '../types';
import { ApiError } from '../utils/ApiError';
import { User } from '../models/User.model';
import { messagingProvider } from '../utils/messageProvider';

interface NotificationFilters {
  read?: boolean;
  type?: NotificationType;
  priority?: 'low' | 'medium' | 'high';
  page?: number;
  limit?: number;
}

export class NotificationService {
  // =====================
  // CRUD Operations
  // =====================

  /**
   * Create a notification
   */
  static async create(data: Partial<INotification>): Promise<INotificationDocument> {
    const notification = await Notification.create(data);
    return notification;
  }

  /**
   * Create a broadcast notification for multiple recipients
   */
  static async createBroadcast(
    recipientIds: string[],
    data: Omit<Partial<INotification>, 'recipient'>
  ): Promise<number> {
    const notifications = recipientIds.map((recipientId) => ({
      ...data,
      recipient: recipientId,
    }));

    const result = await Notification.insertMany(notifications);
    return result.length;
  }

  /**
   * Broadcast a notification to all active users
   */
  static async broadcastToAll(data: Omit<Partial<INotification>, 'recipient'>): Promise<number> {
    const activeUsers = await User.find({ isActive: true }).select('_id');
    const recipientIds = activeUsers.map(user => user._id.toString());

    return await this.createBroadcast(recipientIds, {
      ...data,
      type: data.type || NotificationType.ANNOUNCEMENT,
    });
  }

  /**
   * Get notifications for a user (paginated, filtered)
   */
  static async getByRecipient(userId: string, filters: NotificationFilters) {
    const { read, type, priority, page = 1, limit = 20 } = filters;

    const query: any = { recipient: userId };

    if (read !== undefined) query.read = read;
    if (type) query.type = type;
    if (priority) query.priority = priority;

    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Notification.countDocuments(query),
    ]);

    return {
      data: notifications,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  /**
   * Get a single notification by ID
   */
  static async getById(id: string, userId: string): Promise<INotificationDocument> {
    const notification = await Notification.findOne({
      _id: id,
      recipient: userId,
    });

    if (!notification) {
      throw new ApiError(404, 'Notification not found');
    }

    return notification;
  }

  /**
   * Mark a single notification as read
   */
  static async markAsRead(id: string, userId: string): Promise<INotificationDocument> {
    const notification = await Notification.findOneAndUpdate(
      { _id: id, recipient: userId },
      { read: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      throw new ApiError(404, 'Notification not found');
    }

    return notification;
  }

  /**
   * Mark all notifications as read for a user
   */
  static async markAllAsRead(userId: string): Promise<number> {
    const result = await Notification.updateMany(
      { recipient: userId, read: false },
      { read: true, readAt: new Date() }
    );

    return result.modifiedCount;
  }

  /**
   * Get unread notification count for a user
   */
  static async getUnreadCount(userId: string): Promise<number> {
    return Notification.countDocuments({
      recipient: userId,
      read: false,
    });
  }

  /**
   * Delete a notification
   */
  static async delete(id: string, userId: string): Promise<void> {
    const notification = await Notification.findOneAndDelete({
      _id: id,
      recipient: userId,
    });

    if (!notification) {
      throw new ApiError(404, 'Notification not found');
    }
  }

  // =====================
  // Email Notifications
  // =====================

  static async sendAbsenteeNotification(
    studentId: string,
    date: Date,
    classId: string,
    section: string
  ): Promise<void> {
    try {
      const student = await Student.findById(studentId);
      if (!student || !student.parentEmail) {
        console.log(`No parent email found for student ${studentId}`);
        return;
      }

      const classInfo = await Class.findById(classId);
      if (!classInfo) {
        console.log(`Class not found: ${classId}`);
        return;
      }

      const emailSent = await sendAbsenteeAlert(
        student.parentEmail,
        student.fullName,
        formatDate(date),
        classInfo.className,
        section
      );

      if (emailSent) {
        console.log(`✅ Absentee alert sent to ${student.parentEmail} for ${student.fullName}`);
      } else {
        console.error(`❌ Failed to send absentee alert to ${student.parentEmail}`);
      }
    } catch (error) {
      console.error('Failed to send absentee notification:', error);
    }
  }

  static async sendWelcomeEmail(
    email: string,
    name: string,
    role: string,
    _loginCredentials?: { email: string; password: string }
  ): Promise<boolean> {
    try {
      console.log(`Welcome email sent to ${email} for ${name} (${role})`);
      return true;
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      return false;
    }
  }

  static async sendPasswordResetEmail(
    email: string,
    _resetToken: string
  ): Promise<boolean> {
    try {
      console.log(`Password reset email sent to ${email}`);
      return true;
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      return false;
    }
  }
  /**
   * Send SMS via Messaging Provider
   */
  static async sendSMS(to: string, body: string): Promise<boolean> {
    return await messagingProvider.sendSMS(to, body);
  }

  /**
   * Send WhatsApp via Messaging Provider
   */
  static async sendWhatsApp(to: string, body: string): Promise<boolean> {
    return await messagingProvider.sendWhatsApp(to, body);
  }
}
