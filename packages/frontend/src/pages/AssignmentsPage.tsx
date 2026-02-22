import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, Clock, Download, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import academicService from '../services/academic.service';
import { useAuth } from '../context/AuthContext';
import { Assignment, Student } from '../types/user.types';

const AssignmentsPage: React.FC = () => {
    const { user } = useAuth();
    const student = user as Student;
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchAssignments = async () => {
            if (!student || !student.class || !student.section) return;

            try {
                setLoading(true);
                const res = await academicService.getAssignments(student.class as string, student.section);
                setAssignments(res.data || []);
            } catch (err: any) {
                setError(err?.message || 'Failed to fetch assignments');
            } finally {
                setLoading(false);
            }
        };

        fetchAssignments();
    }, [user]);

    const getStatusColor = (dueDate: string) => {
        const today = new Date();
        const due = new Date(dueDate);
        const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return 'text-red-600 bg-red-50 border-red-100';
        if (diffDays <= 2) return 'text-orange-600 bg-orange-50 border-orange-100';
        return 'text-green-600 bg-green-50 border-green-100';
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Assignments</h1>
                    <p className="text-gray-500 mt-1">Track your homework and upcoming tasks</p>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    {error}
                </div>
            )}

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white rounded-xl h-64 animate-pulse shadow-sm border border-gray-100"></div>
                    ))}
                </div>
            ) : assignments.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="h-20 w-20 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <BookOpen className="h-10 w-10" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800">No assignments found</h3>
                    <p className="text-gray-500 mt-2">You're all caught up! There are no active assignments for your class.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {assignments.map((assignment) => (
                        <div
                            key={assignment._id}
                            className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group"
                        >
                            <div className="h-2 bg-primary-600"></div>
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <span className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-bold uppercase tracking-wider">
                                        {assignment.subject}
                                    </span>
                                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(assignment.dueDate)}`}>
                                        <Clock className="h-3.5 w-3.5" />
                                        {new Date(assignment.dueDate) < new Date() ? 'Overdue' : 'Active'}
                                    </div>
                                </div>

                                <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-primary-600 transition-colors">
                                    {assignment.title}
                                </h3>
                                <p className="text-gray-600 text-sm line-clamp-3 mb-6">
                                    {assignment.description}
                                </p>

                                <div className="space-y-3 pt-4 border-t border-gray-50">
                                    <div className="flex items-center gap-3 text-sm text-gray-500">
                                        <Calendar className="h-4 w-4 text-primary-500" />
                                        <span>Due: <strong>{formatDate(assignment.dueDate)}</strong></span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-500">
                                        <FileText className="h-4 w-4 text-primary-500" />
                                        <span>Posted by: <strong>{(assignment.teacher as any)?.fullName || 'Teacher'}</strong></span>
                                    </div>
                                </div>

                                <div className="mt-6 flex gap-2">
                                    <button className="flex-1 bg-primary-600 text-white px-4 py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium text-sm flex items-center justify-center gap-2">
                                        <CheckCircle className="h-4 w-4" />
                                        Mark Done
                                    </button>
                                    {assignment.attachments && assignment.attachments.length > 0 && (
                                        <button className="bg-gray-50 text-gray-700 border border-gray-200 p-2.5 rounded-lg hover:bg-gray-100 transition-colors">
                                            <Download className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AssignmentsPage;
