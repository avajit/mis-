import React, { useEffect, useState } from 'react';
import {
    Users,
    Save,
    AlertCircle,
    CheckCircle,
} from 'lucide-react';
import { classService } from '../services/class.service';
import { studentService } from '../services/student.service';
import marksService from '../services/marks.service';
import { Class, Student, Result } from '../types/user.types';

const RecordResults: React.FC = () => {
    const [classes, setClasses] = useState<Class[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSection, setSelectedSection] = useState('');
    const [subject, setSubject] = useState('');
    const [examName, setExamName] = useState('');
    const [academicYear, setAcademicYear] = useState(`${new Date().getFullYear()}-${new Date().getFullYear() + 1}`);
    const [totalMarks, setTotalMarks] = useState(100);

    const [marks, setMarks] = useState<Record<string, number>>({});
    const [remarks, setRemarks] = useState<Record<string, string>>({});

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const res = await classService.getAllClasses();
            setClasses(res.data || []);
        } catch (err: any) {
            setError('Failed to load classes');
        } finally {
            setLoading(false);
        }
    };

    const fetchStudents = async () => {
        if (!selectedClass || !selectedSection) return;
        try {
            setLoading(true);
            const res = await studentService.getStudentsByClass(selectedClass, selectedSection);
            setStudents(res.data || []);
            // Reset marks/remarks
            setMarks({});
            setRemarks({});
        } catch (err: any) {
            setError('Failed to load students');
        } finally {
            setLoading(false);
        }
    };

    const handleMarkChange = (studentId: string, value: string) => {
        const val = parseInt(value);
        if (isNaN(val)) {
            const newMarks = { ...marks };
            delete newMarks[studentId];
            setMarks(newMarks);
            return;
        }
        setMarks({ ...marks, [studentId]: val });
    };

    const handleRemarkChange = (studentId: string, value: string) => {
        setRemarks({ ...remarks, [studentId]: value });
    };

    const calculateGrade = (obtained: number, total: number) => {
        const percent = (obtained / total) * 100;
        if (percent >= 90) return 'A+';
        if (percent >= 80) return 'A';
        if (percent >= 70) return 'B';
        if (percent >= 60) return 'C';
        if (percent >= 50) return 'D';
        return 'F';
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (students.length === 0) {
            setError('No students to record results for');
            return;
        }

        const resultsData: Partial<Result>[] = students.map(student => ({
            student: student._id!,
            subject,
            examName,
            totalMarks,
            marksObtained: marks[student._id!] || 0,
            grade: calculateGrade(marks[student._id!] || 0, totalMarks),
            academicYear,
            remarks: remarks[student._id!] || ''
        }));

        try {
            setSubmitting(true);
            // Use marksService for individual or bulk entries
            await Promise.all(resultsData.map(data => marksService.createMark(data)));
            setSuccess(`Successfully recorded results for ${students.length} students`);
            setStudents([]);
            setSelectedClass('');
            setSelectedSection('');
            setSubject('');
            setExamName('');
            setTimeout(() => setSuccess(''), 5000);
        } catch (err: any) {
            setError(err?.message || 'Failed to save results');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Record Results</h1>
                    <p className="text-gray-500 mt-1">Enter examination marks for student classes</p>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    {error}
                </div>
            )}

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    {success}
                </div>
            )}

            {/* Selection Form */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <form className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Class</label>
                        <select
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary-500/20 outline-none"
                        >
                            <option value="">Select Class</option>
                            {classes.map(c => (
                                <option key={c._id} value={c._id}>{c.className}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Section</label>
                        <select
                            value={selectedSection}
                            onChange={(e) => setSelectedSection(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary-500/20 outline-none"
                        >
                            <option value="">Select Section</option>
                            <option value="A">A</option>
                            <option value="B">B</option>
                            <option value="C">C</option>
                            <option value="D">D</option>
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button
                            type="button"
                            onClick={fetchStudents}
                            disabled={!selectedClass || !selectedSection || loading}
                            className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white px-4 py-2.5 rounded-lg hover:bg-primary-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Users className="h-5 w-5" />
                            Load Students
                        </button>
                    </div>
                </form>
            </div>

            {students.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                    <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Subject</label>
                                <input
                                    type="text"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="e.g. Mathematics"
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Exam Name</label>
                                <input
                                    type="text"
                                    value={examName}
                                    onChange={(e) => setExamName(e.target.value)}
                                    placeholder="e.g. Unit Test 1"
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Total Marks</label>
                                <input
                                    type="number"
                                    value={totalMarks}
                                    onChange={(e) => setTotalMarks(parseInt(e.target.value) || 0)}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Academic Year</label>
                                <select
                                    value={academicYear}
                                    onChange={(e) => setAcademicYear(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-primary-500 outline-none"
                                >
                                    <option value={`${new Date().getFullYear() - 1}-${new Date().getFullYear()}`}>{new Date().getFullYear() - 1}-{new Date().getFullYear()}</option>
                                    <option value={`${new Date().getFullYear()}-${new Date().getFullYear() + 1}`}>{new Date().getFullYear()}-{new Date().getFullYear() + 1}</option>
                                    <option value={`${new Date().getFullYear() + 1}-${new Date().getFullYear() + 2}`}>{new Date().getFullYear() + 1}-{new Date().getFullYear() + 2}</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Roll No</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Student Name</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-32">Marks Obtained</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-24">Grade</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Remarks</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {students.map((student) => (
                                    <tr key={student._id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">
                                            {student.rollNumber}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold text-xs">
                                                    {student.fullName?.charAt(0)}
                                                </div>
                                                <span className="text-sm font-medium text-gray-700">{student.fullName}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <input
                                                type="number"
                                                max={totalMarks}
                                                placeholder="0"
                                                value={marks[student._id!] || ''}
                                                onChange={(e) => handleMarkChange(student._id!, e.target.value)}
                                                className="w-full px-3 py-1.5 border border-gray-200 rounded text-sm focus:border-primary-500 outline-none"
                                            />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px - 2 py - 1 rounded text - xs font - bold ${calculateGrade(marks[student._id!] || 0, totalMarks) === 'F'
                                                ? 'bg-red-100 text-red-700'
                                                : 'bg-green-100 text-green-700'
                                                } `}>
                                                {calculateGrade(marks[student._id!] || 0, totalMarks)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <input
                                                type="text"
                                                placeholder="Optional remarks"
                                                value={remarks[student._id!] || ''}
                                                onChange={(e) => handleRemarkChange(student._id!, e.target.value)}
                                                className="w-full px-3 py-1.5 border border-gray-200 rounded text-sm focus:border-primary-500 outline-none"
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setStudents([])}
                            className="bg-white text-gray-700 border border-gray-200 px-6 py-2 rounded-lg hover:bg-gray-50 transition-all font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={submitting || !subject || !examName}
                            className="flex items-center gap-2 bg-primary-600 text-white px-8 py-2 rounded-lg hover:bg-primary-700 transition-all font-medium shadow-md active:scale-95 disabled:opacity-50"
                        >
                            {submitting ? 'Saving...' : 'Publish Results'}
                            <Save className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecordResults;
