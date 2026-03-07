import React, { useState, useEffect } from 'react';
import {
    Book as BookIcon,
    Search,
    Plus,
    BookOpen,
    Tag,
    MapPin,
    AlertCircle,
    CheckCircle2,
    RotateCcw,
    Bookmark
} from 'lucide-react';
import libraryService, { Book } from '../services/library.service';
import LoadingSpinner from '../components/common/LoadingSpinner';

const LibraryManagementPage: React.FC = () => {
    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'catalog' | 'issues'>('catalog');

    useEffect(() => {
        fetchBooks();
    }, [searchTerm]);

    const fetchBooks = async () => {
        try {
            setLoading(true);
            const res = await libraryService.getBooks(searchTerm);
            setBooks(res.data || []);
        } catch (error) {
            console.error('Error fetching books:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Library Management</h1>
                    <p className="text-gray-500 mt-1">Manage books catalog, issues, returns and student fines</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 rounded-xl text-white hover:bg-indigo-700 transition-all font-medium shadow-md shadow-indigo-100">
                        <Plus size={18} />
                        Add New Book
                    </button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="p-4 bg-blue-50 rounded-2xl text-blue-600">
                        <BookIcon size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-gray-500">Total Books</p>
                        <p className="text-2xl font-black text-gray-900">{books.length}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-600">
                        <CheckCircle2 size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-gray-500">Available</p>
                        <p className="text-2xl font-black text-gray-900">
                            {books.reduce((acc, b) => acc + b.availableCopies, 0)}
                        </p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                    <div className="p-4 bg-amber-50 rounded-2xl text-amber-600">
                        <AlertCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-gray-500">Active Issues</p>
                        <p className="text-2xl font-black text-gray-900">12</p>
                    </div>
                </div>
            </div>

            {/* Content Tabs & Search */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex p-1 bg-slate-100 rounded-2xl w-fit">
                    <button
                        onClick={() => setActiveTab('catalog')}
                        className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'catalog' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Bookmark size={18} />
                        Catalog
                    </button>
                    <button
                        onClick={() => setActiveTab('issues')}
                        className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'issues' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <RotateCcw size={18} />
                        Issued Books
                    </button>
                </div>
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search title, author or ISBN..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Books Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {books.length > 0 ? (
                    books.map((book) => (
                        <BookCard key={book._id} book={book} />
                    ))
                ) : (
                    <div className="col-span-full py-20 text-center text-gray-400">
                        No books found in the library catalog.
                    </div>
                )}
            </div>
        </div>
    );
};

// Sub-components
const BookCard: React.FC<{ book: Book }> = ({ book }) => (
    <div className="group bg-white p-5 rounded-3xl border border-gray-100 hover:border-indigo-200 transition-all hover:shadow-xl hover:shadow-indigo-50/50 flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                <BookOpen size={24} />
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${book.availableCopies > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                }`}>
                {book.availableCopies > 0 ? 'Available' : 'Out of Stock'}
            </span>
        </div>

        <div className="flex-1">
            <h3 className="font-bold text-gray-900 text-lg line-clamp-2 mb-1">{book.title}</h3>
            <p className="text-gray-500 text-sm mb-4">by {book.author}</p>

            <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Tag size={14} className="text-indigo-400" />
                    <span className="font-medium">{book.category}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <MapPin size={14} className="text-indigo-400" />
                    <span>Shelf: {book.location || 'Not Set'}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <AlertCircle size={14} className="text-indigo-400" />
                    <span>ISBN: {book.isbn}</span>
                </div>
            </div>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between">
            <div className="text-xs text-gray-400">
                <span className="font-bold text-gray-900">{book.availableCopies}</span> / {book.totalCopies} Copies
            </div>
            <button className="px-4 py-2 bg-slate-50 text-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-600 hover:text-white transition-all">
                Issue Book
            </button>
        </div>
    </div>
);

export default LibraryManagementPage;
