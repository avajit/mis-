import { Router } from 'express';
import { LibraryController } from '../controllers/library.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

router.use(protect);

router.get('/books', LibraryController.searchBooks);
router.post('/books', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), LibraryController.addBook);
router.post('/issue', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), LibraryController.issueBook);
router.patch('/return/:id', authorize(UserRole.PRINCIPAL, UserRole.TEACHER), LibraryController.returnBook);

export default router;
