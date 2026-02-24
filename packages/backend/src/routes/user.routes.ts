import express from 'express';
import { userController } from '../controllers/user.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = express.Router();

// Protect all routes
router.use(protect);

// GET /users/me — Authenticated user profile
router.get('/me', userController.getMe);

// GET /users — List with filters (Principal only)
router.get('/', authorize(UserRole.PRINCIPAL), userController.getAllUsers);

// POST /users/students — Create single student (Principal)
router.post('/students', authorize(UserRole.PRINCIPAL), userController.createStudent);

// POST /users/teachers — Create single teacher (Principal)
router.post('/teachers', authorize(UserRole.PRINCIPAL), userController.createTeacher);

// POST /users/bulk/students — Bulk create students (Principal)
router.post('/bulk/students', authorize(UserRole.PRINCIPAL), userController.bulkCreateStudents);

// POST /users/bulk/teachers — Bulk create teachers (Principal)
router.post('/bulk/teachers', authorize(UserRole.PRINCIPAL), userController.bulkCreateTeachers);

// GET /users/:id — Get user by ID (Principal, Teacher for own data, Student for own data)
router.get('/:id', authorize(UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT), userController.getUserById);

// PUT /users/:id — Update user (Principal, Teacher for own, Student for own)
router.put('/:id', authorize(UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT), userController.updateUser);

// PATCH /users/:id/role — Change role (Principal only)
router.patch('/:id/role', authorize(UserRole.PRINCIPAL), userController.updateRole);

// PATCH /users/:id/status — Activate/Deactivate (Principal only)
router.patch('/:id/status', authorize(UserRole.PRINCIPAL), userController.updateStatus);

// PATCH /users/:id/class — Update student class (Principal only)
router.patch('/:id/class', authorize(UserRole.PRINCIPAL), userController.updateClass);

// PATCH /users/:id/subjects — Update teacher subjects (Principal only)
router.patch('/:id/subjects', authorize(UserRole.PRINCIPAL), userController.updateSubjects);

// PATCH /users/:id/reset-password — Admin password reset (Principal, Teacher for own)
router.patch('/:id/reset-password', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), userController.resetUserPassword);

// PATCH /users/:id/archive — Archive user (Principal only)
router.patch('/:id/archive', authorize(UserRole.PRINCIPAL), userController.archiveUser);

// DELETE /users/:id — Soft delete (Principal only)
router.delete('/:id', authorize(UserRole.PRINCIPAL), userController.deleteUser);

export default router;