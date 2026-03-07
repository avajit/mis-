import { Request, Response } from 'express';
import { LibraryService } from '../services/library.service';

export class LibraryController {
    static async addBook(req: Request, res: Response) {
        const book = await LibraryService.addBook(req.body);
        res.status(201).json({ success: true, data: book });
    }

    static async searchBooks(req: Request, res: Response) {
        const query = req.query.q as string;
        const books = await LibraryService.searchBooks(query);
        res.status(200).json({ success: true, data: books });
    }

    static async issueBook(req: Request, res: Response) {
        const { bookId, userId, userRole, days } = req.body;
        const issue = await LibraryService.issueBook(bookId, userId, userRole, days);
        res.status(201).json({ success: true, data: issue });
    }

    static async returnBook(req: Request, res: Response) {
        const { id } = req.params;
        const { remarks } = req.body;
        const issue = await LibraryService.returnBook(id, remarks);
        res.status(200).json({ success: true, data: issue });
    }
}
