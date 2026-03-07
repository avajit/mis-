import api from './api';
import { ApiResponse } from '../types/user.types';

export enum IssueStatus {
    ISSUED = 'issued',
    RETURNED = 'returned',
    OVERDUE = 'overdue',
    LOST = 'lost'
}

export interface Book {
    _id: string;
    title: string;
    author: string;
    isbn: string;
    category: string;
    totalCopies: number;
    availableCopies: number;
    location?: string;
}

export interface BookIssue {
    _id: string;
    bookId: Book;
    userId: string;
    userRole: 'student' | 'teacher';
    issueDate: string;
    dueDate: string;
    returnDate?: string;
    status: IssueStatus;
    fineAmount: number;
}

export const libraryService = {
    getBooks: async (query: string = '') => {
        const response = await api.get<ApiResponse<Book[]>>('/library/books', { params: { q: query } });
        return response.data;
    },

    addBook: async (data: any) => {
        const response = await api.post<ApiResponse<Book>>('/library/books', data);
        return response.data;
    },

    issueBook: async (data: { bookId: string; userId: string; userRole: string; days?: number }) => {
        const response = await api.post<ApiResponse<BookIssue>>('/library/issue', data);
        return response.data;
    },

    returnBook: async (id: string, remarks?: string) => {
        const response = await api.patch<ApiResponse<BookIssue>>(`/library/return/${id}`, { remarks });
        return response.data;
    }
};

export default libraryService;
