import { Book, BookIssue, IssueStatus } from '../models/Library.model';
import { ApiError } from '../utils/ApiError';

export class LibraryService {
    /**
     * Add New Book
     */
    static async addBook(data: any) {
        const book = await Book.create({
            ...data,
            availableCopies: data.totalCopies
        });
        return book;
    }

    /**
     * Search Books
     */
    static async searchBooks(query: string) {
        const filter = query
            ? {
                $or: [
                    { title: { $regex: query, $options: 'i' } },
                    { author: { $regex: query, $options: 'i' } },
                    { isbn: { $regex: query, $options: 'i' } }
                ]
            }
            : {};
        return await Book.find(filter);
    }

    /**
     * Issue a Book
     */
    static async issueBook(bookId: string, userId: string, userRole: 'student' | 'teacher', days: number = 14) {
        const book = await Book.findById(bookId);
        if (!book || book.availableCopies <= 0) {
            throw new ApiError(400, 'Book not available for issue');
        }

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + days);

        const issue = await BookIssue.create({
            bookId,
            userId,
            userRole,
            dueDate
        });

        // Update book availability
        book.availableCopies -= 1;
        await book.save();

        return issue;
    }

    /**
     * Return a Book
     */
    static async returnBook(issueId: string, remarks?: string) {
        const issue = await BookIssue.findById(issueId);
        if (!issue || issue.status !== IssueStatus.ISSUED) {
            throw new ApiError(404, 'Active book issue not found');
        }

        issue.status = IssueStatus.RETURNED;
        issue.returnDate = new Date();
        if (remarks) issue.remarks = remarks;

        // Calculate fine if overdue
        if (issue.returnDate > issue.dueDate) {
            const diffTime = Math.abs(issue.returnDate.getTime() - issue.dueDate.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            issue.fineAmount = diffDays * 5; // 5 units per day fine
        }

        await issue.save();

        // Update book availability
        const book = await Book.findById(issue.bookId);
        if (book) {
            book.availableCopies += 1;
            await book.save();
        }

        return issue;
    }

    /**
     * Get User's Issued Books
     */
    static async getUserIssues(userId: string) {
        return await BookIssue.find({ userId, status: IssueStatus.ISSUED }).populate('bookId');
    }
}
