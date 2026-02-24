import React, { useEffect, useState } from 'react';
import { Shield, AlertTriangle, CheckCircle, Search, Plus, Edit2 } from 'lucide-react';
import { disciplineService } from '../services/discipline.service';
import { studentService } from '../services/student.service';
import { DisciplineRecord, Student, UserRole, DisciplineType, SeverityLevel } from '../types/user.types';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

const DisciplinePage: React.FC = () => {
    const { user } = useAuth();
    const [records, setRecords] = useState<DisciplineRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [students, setStudents] = useState<Student[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Form State
    const [formData, setFormData] = useState({
        student: '',
        type: 'warning' as any,
        severity: 'medium' as any,
        description: '',
        actionTaken: '',
    });

    const fetchRecords = async () => {
        try {
            const res = await disciplineService.getAll();
            setRecords(res.data || []);
        } catch (err) {
            console.error('Failed to fetch discipline records', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchStudents = async () => {
        try {
            const res = await studentService.getAllStudents();
            setStudents(res.data || []);
        } catch (err) {
            console.error('Failed to fetch students', err);
        }
    };

    useEffect(() => {
        fetchRecords();
        if (user?.role === UserRole.PRINCIPAL || user?.role === UserRole.TEACHER) {
            fetchStudents();
        }
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await disciplineService.create(formData);
            setShowForm(false);
            setFormData({
                student: '',
                type: 'warning',
                severity: 'medium',
                description: '',
                actionTaken: '',
            });
            fetchRecords();
        } catch (err) {
            alert('Failed to report incident');
        }
    };

    const handleResolve = async (id: string) => {
        try {
            await disciplineService.resolve(id, 'Resolved by management');
            fetchRecords();
        } catch (err) {
            console.error('Failed to resolve', err);
        }
    };

    const filteredRecords = records.filter(r =>
        (r.student as any)?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-red-100 rounded-xl text-red-600">
                        <Shield className="h-6 w-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Discipline Management</h1>
                        <p className="text-sm text-gray-500">Track achievements and disciplinary incidents</p>
                    </div>
                </div>

                {(user?.role === UserRole.PRINCIPAL || user?.role === UserRole.TEACHER) && (
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
                    >
                        <Plus className="h-4 w-4" />
                        Report Incident
                    </button>
                )}
            </div>

            {showForm && (
                <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-600">
                    <h2 className="text-lg font-bold text-gray-800 mb-4">New Incident Report</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
                            <select
                                required
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                value={formData.student}
                                onChange={e => setFormData({ ...formData, student: e.target.value })}
                            >
                                <option value="">Select Student</option>
                                {students.map(s => (
                                    <option key={s._id} value={s._id}>{s.fullName} ({s.studentId})</option>
                                ))}
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                <select
                                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                    value={formData.type}
                                    onChange={e => setFormData({ ...formData, type: e.target.value as DisciplineType })}
                                >
                                    <option value="warning">Warning</option>
                                    <option value="suspension">Suspension</option>
                                    <option value="expulsion">Expulsion</option>
                                    <option value="achievement">Achievement</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Severity Level</label>
                                <select
                                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                    value={formData.severity}
                                    onChange={e => setFormData({ ...formData, severity: e.target.value as SeverityLevel })}
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Incident Description</label>
                            <textarea
                                required
                                rows={3}
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                placeholder="Details of the incident or achievement..."
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Action Taken (Optional)</label>
                            <input
                                type="text"
                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                placeholder="Immediate action taken..."
                                value={formData.actionTaken}
                                onChange={e => setFormData({ ...formData, actionTaken: e.target.value })}
                            />
                        </div>
                        <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="bg-primary-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary-700"
                            >
                                Submit Report
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search records by student or description..."
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-primary-500"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 font-semibold text-sm uppercase tracking-wider">
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Student</th>
                                <th className="px-6 py-4">Type</th>
                                <th className="px-6 py-4">Severity</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredRecords.map((record) => (
                                <tr key={record._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {record.date ? format(new Date(record.date), 'dd MMM yyyy') : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-800">{(record.student as any)?.fullName || 'Unknown Student'}</div>
                                        <div className="text-xs text-gray-500">{(record.student as any)?.studentId}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${record.type === 'achievement' ? 'bg-green-100 text-green-700' :
                                            record.type === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                                                record.type === 'suspension' ? 'bg-orange-100 text-orange-700' :
                                                    'bg-red-100 text-red-700'
                                            }`}>
                                            {record.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`flex items-center gap-1.5 text-sm font-medium ${record.severity === 'critical' ? 'text-red-600' :
                                            record.severity === 'high' ? 'text-orange-600' :
                                                record.severity === 'medium' ? 'text-yellow-600' :
                                                    'text-blue-600'
                                            }`}>
                                            <AlertTriangle className="h-4 w-4" />
                                            {record.severity}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {record.resolved ? (
                                            <span className="inline-flex items-center gap-1 text-green-600 text-sm font-medium">
                                                <CheckCircle className="h-4 w-4" />
                                                Resolved
                                            </span>
                                        ) : (
                                            <span className="text-gray-400 text-sm italic">Pending</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            {!record.resolved && user?.role === UserRole.PRINCIPAL && (
                                                <button
                                                    onClick={() => handleResolve(record._id)}
                                                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                                    title="Mark Resolved"
                                                >
                                                    <CheckCircle className="h-5 w-5" />
                                                </button>
                                            )}
                                            <button className="p-2 text-gray-400 hover:text-primary-600 transition-colors">
                                                <Edit2 className="h-5 w-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredRecords.length === 0 && (
                        <div className="p-10 text-center text-gray-500">
                            No matching records found.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DisciplinePage;
