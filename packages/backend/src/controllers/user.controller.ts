import { Request, Response } from 'express';
import { User } from '../models/User.model';
import { UserRole } from '../types';
import { UserService } from '../services/user.service';

export const userController = {
  // GET /users?role=&status=&class=&page=&limit=
  getAllUsers: async (req: Request, res: Response): Promise<void> => {
    try {
      const { role, status, class: classId, page = '1', limit = '20', search } = req.query;

      const filter: any = {};
      if (role) filter.role = role;
      if (status === 'active') filter.isActive = true;
      else if (status === 'inactive') filter.isActive = false;
      if (classId) filter.class = classId;
      if (search) {
        filter.$or = [
          { fullName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ];
      }

      const pageNum = parseInt(page as string) || 1;
      const limitNum = parseInt(limit as string) || 20;
      const skip = (pageNum - 1) * limitNum;

      const { users, total } = await UserService.getAllUsers(filter, skip, limitNum);

      res.status(200).json({
        success: true,
        count: users.length,
        data: users,
        meta: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message || 'Failed to fetch users' });
    }
  },

  // GET /users/me
  getMe: async (req: Request, res: Response): Promise<void> => {
    try {
      const user = await UserService.getUserById((req as any).user._id);
      if (!user) { res.status(404).json({ success: false, error: 'User not found' }); return; }
      res.status(200).json({ success: true, data: user });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // GET /users/:id
  getUserById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const currentUser = (req as any).user;

      // Self-access guard
      if (currentUser.role !== UserRole.PRINCIPAL && currentUser._id.toString() !== id) {
        res.status(403).json({ success: false, error: 'Access denied: You can only view your own profile' });
        return;
      }

      const user = await UserService.getUserById(id);
      if (!user) { res.status(404).json({ success: false, error: 'User not found' }); return; }
      res.status(200).json({ success: true, data: user });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message || 'Failed to fetch user' });
    }
  },

  // POST /users/students
  createStudent: async (req: Request, res: Response): Promise<void> => {
    try {
      const { email } = req.body;
      const existingUser = await User.findOne({ email });
      if (existingUser) { res.status(400).json({ success: false, error: 'Student with this email already exists' }); return; }

      const student = await UserService.createStudent(req.body);
      res.status(201).json({ success: true, data: student });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message || 'Failed to create student' });
    }
  },

  // POST /users/teachers
  createTeacher: async (req: Request, res: Response): Promise<void> => {
    try {
      const { email } = req.body;
      const existingUser = await User.findOne({ email });
      if (existingUser) { res.status(400).json({ success: false, error: 'Teacher with this email already exists' }); return; }

      const teacher = await UserService.createTeacher(req.body);
      res.status(201).json({ success: true, data: teacher });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message || 'Failed to create teacher' });
    }
  },

  // POST /users/bulk/students
  bulkCreateStudents: async (req: Request, res: Response): Promise<void> => {
    try {
      const { students } = req.body;
      if (!Array.isArray(students) || students.length === 0) {
        res.status(400).json({ success: false, error: 'students array is required' }); return;
      }

      const result = await UserService.bulkCreateStudents(students);
      res.status(201).json({
        success: true,
        data: {
          ...result,
          summary: { total: students.length, created: result.created.length, failed: result.failed.length }
        }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // POST /users/bulk/teachers
  bulkCreateTeachers: async (req: Request, res: Response): Promise<void> => {
    try {
      const { teachers } = req.body;
      if (!Array.isArray(teachers) || teachers.length === 0) {
        res.status(400).json({ success: false, error: 'teachers array is required' }); return;
      }

      const result = await UserService.bulkCreateTeachers(teachers);
      res.status(201).json({
        success: true,
        data: {
          ...result,
          summary: { total: teachers.length, created: result.created.length, failed: result.failed.length }
        }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // PUT /users/:id
  updateUser: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const currentUser = (req as any).user;
      const targetUser = await User.findById(id) as any;

      if (!targetUser) {
        res.status(404).json({ success: false, error: 'User not found' });
        return;
      }

      // 🧠 Granular RBAC Check
      let isAllowed = false;

      if (currentUser.role === UserRole.PRINCIPAL) {
        isAllowed = true;
      } else if (currentUser._id.toString() === id) {
        // Self-access
        isAllowed = true;
      } else if (currentUser.role === UserRole.TEACHER && targetUser.role === UserRole.STUDENT) {
        // Teacher editing student - check linkage
        isAllowed = await UserService.isTeacherAssignedToStudent(currentUser._id.toString(), id);
      }

      if (!isAllowed) {
        res.status(403).json({ success: false, error: 'Access denied: You do not have permission to edit this user' });
        return;
      }

      const updates = { ...req.body };

      // 🛡️ Security: Restricted Fields
      const restrictedFields = ['password'];

      if (currentUser.role !== UserRole.PRINCIPAL) {
        // Non-principals cannot change roles, status, or academic data
        restrictedFields.push('role', 'isActive', 'class', 'section', 'rollNumber', 'subjects', 'teacherId', 'studentId');
      }

      restrictedFields.forEach(field => delete updates[field]);

      const user = await UserService.updateUser(id, updates);
      res.status(200).json({ success: true, data: user });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message || 'Failed to update user' });
    }
  },

  // PATCH /users/:id/role
  updateRole: async (req: Request, res: Response): Promise<void> => {
    try {
      const { role } = req.body;
      const user = await UserService.updateUser(req.params.id, { role });
      if (!user) { res.status(404).json({ success: false, error: 'User not found' }); return; }
      res.status(200).json({ success: true, data: user, message: `Role updated to ${role}` });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // PATCH /users/:id/status
  updateStatus: async (req: Request, res: Response): Promise<void> => {
    try {
      const { isActive } = req.body;
      const user = await UserService.updateUser(req.params.id, { isActive });
      if (!user) { res.status(404).json({ success: false, error: 'User not found' }); return; }
      res.status(200).json({ success: true, data: user, message: `User ${isActive ? 'activated' : 'deactivated'}` });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // PATCH /users/:id/class
  updateClass: async (req: Request, res: Response): Promise<void> => {
    try {
      const { classId, section, rollNumber } = req.body;
      const update: any = { class: classId, section };
      if (rollNumber) update.rollNumber = rollNumber;

      const user = await UserService.updateStudent(req.params.id, update);
      if (!user) { res.status(404).json({ success: false, error: 'Student not found' }); return; }
      res.status(200).json({ success: true, data: user, message: 'Class updated' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // PATCH /users/:id/subjects
  updateSubjects: async (req: Request, res: Response): Promise<void> => {
    try {
      const { subjects } = req.body;
      const user = await UserService.updateTeacher(req.params.id, { subjects });
      if (!user) { res.status(404).json({ success: false, error: 'Teacher not found' }); return; }
      res.status(200).json({ success: true, data: user, message: 'Subjects updated' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // PATCH /users/:id/reset-password
  resetUserPassword: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { newPassword } = req.body;
      const currentUser = (req as any).user;
      const targetUser = await User.findById(id) as any;

      if (!targetUser) {
        res.status(404).json({ success: false, error: 'User not found' });
        return;
      }

      // 🧠 Granular RBAC Check for Password Reset
      let isAllowed = false;

      if (currentUser.role === UserRole.PRINCIPAL) {
        isAllowed = true;
      } else if (currentUser._id.toString() === id) {
        isAllowed = true;
      } else if (currentUser.role === UserRole.TEACHER && targetUser.role === UserRole.STUDENT) {
        // Teacher resetting student password - check linkage
        isAllowed = await UserService.isTeacherAssignedToStudent(currentUser._id.toString(), id);
      }

      if (!isAllowed) {
        res.status(403).json({ success: false, error: 'Access denied: You cannot reset this user\'s password' });
        return;
      }

      await UserService.resetPassword(id, newPassword);
      res.status(200).json({ success: true, message: 'Password reset successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // PATCH /users/:id/archive
  archiveUser: async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await UserService.archiveUser(req.params.id);
      if (!result) { res.status(404).json({ success: false, error: 'User not found' }); return; }
      res.status(200).json({ success: true, message: 'User archived successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // DELETE /users/:id (soft delete)
  deleteUser: async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await UserService.deleteUser(req.params.id);
      if (!result) { res.status(404).json({ success: false, error: 'User not found' }); return; }
      res.status(200).json({ success: true, message: 'User deactivated successfully' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message || 'Failed to delete user' });
    }
  },
};
