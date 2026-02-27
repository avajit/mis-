import React, { useEffect, useState } from 'react';
import { Plus, X, UserPlus, Search, ChevronRight, Briefcase, GraduationCap, Edit2 } from 'lucide-react';
import { teacherService } from '../services/teacher.service';
import { userService } from '../services/user.service';
import { Teacher, UserRole } from '../types/user.types';
import { useAuth } from '../context/AuthContext';

const TeachersPage: React.FC = () => {
    const { user } = useAuth();
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);

    const fetchTeachers = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await teacherService.getAllTeachers();
            setTeachers(res.data || []);
        } catch (err: any) {
            setError(typeof err === 'string' ? err : 'Failed to fetch teachers');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchTeachers(); }, []);

    const filteredTeachers = teachers.filter(t =>
        !searchQuery.trim() ||
        t.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.teacherId?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Teachers</h1>
                    <p className="text-gray-500 mt-1">Manage teaching staff and assignments</p>
                </div>
                {user?.role === UserRole.PRINCIPAL && (
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-lg hover:bg-primary-700 transition-all shadow-md hover:shadow-lg"
                    >
                        <Plus className="h-5 w-5" />
                        Add Teacher
                    </button>
                )}
            </div>

            {/* Search */}
            <div className="bg-white rounded-xl shadow-md p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search teachers by name, email, or ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50"
                    />
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>
            )}

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
                </div>
            ) : filteredTeachers.length === 0 ? (
                <div className="bg-white rounded-xl shadow-md p-16 text-center">
                    <GraduationCap className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium text-gray-500">
                        {searchQuery ? 'No teachers match your search' : 'No teachers found'}
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Teacher</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Specialization</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Classes</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredTeachers.map((teacher) => (
                                    <tr
                                        key={teacher._id || teacher.id}
                                        onClick={() => setSelectedTeacher(teacher)}
                                        className="hover:bg-primary-50/50 cursor-pointer transition-colors"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-semibold text-sm">
                                                    {teacher.fullName?.charAt(0) || '?'}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-800">{teacher.fullName}</p>
                                                    <p className="text-xs text-gray-500">{teacher.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="bg-gray-100 text-gray-700 px-2.5 py-1 rounded-md text-sm font-mono">
                                                {teacher.teacherId}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{teacher.phone || 'N/A'}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1">
                                                {(teacher.specialization || []).slice(0, 2).map((spec, i) => (
                                                    <span key={i} className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded text-xs font-medium">
                                                        {spec}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${teacher.employmentType === 'permanent' ? 'bg-green-50 text-green-700' :
                                                teacher.employmentType === 'contract' ? 'bg-blue-50 text-blue-700' :
                                                    'bg-orange-50 text-orange-700'
                                                }`}>
                                                {teacher.employmentType || 'permanent'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm font-medium text-gray-700">
                                                {teacher.assignedClasses?.length || 0}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <ChevronRight className="h-4 w-4 text-gray-400" />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50">
                        <p className="text-sm text-gray-500">
                            Showing <span className="font-medium">{filteredTeachers.length}</span> teachers
                        </p>
                    </div>
                </div>
            )}

            {/* Teacher Detail Panel */}
            {selectedTeacher && (
                <TeacherDetailPanel
                    teacher={selectedTeacher}
                    onClose={() => setSelectedTeacher(null)}
                    onEdit={() => setShowEditModal(true)}
                />
            )}

            {/* Edit Teacher Modal */}
            {showEditModal && selectedTeacher && (
                <EditTeacherModal
                    teacher={selectedTeacher}
                    onClose={() => setShowEditModal(false)}
                    onSuccess={() => { setShowEditModal(false); fetchTeachers(); setSelectedTeacher(null); }}
                />
            )}

            {/* Add Teacher Modal */}
            {showAddModal && (
                <AddTeacherModal
                    onClose={() => setShowAddModal(false)}
                    onSuccess={() => { setShowAddModal(false); fetchTeachers(); }}
                />
            )}
        </div>
    );
};

// ============ Teacher Detail Panel ============

const TeacherDetailPanel: React.FC<{ teacher: Teacher; onClose: () => void; onEdit: () => void }> = ({ teacher, onClose, onEdit }) => {
    const { user } = useAuth();
    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-end" onClick={onClose}>
            <div className="bg-white w-full max-w-md h-full overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-gray-800">Teacher Details</h2>
                    <div className="flex items-center gap-2">
                        {user?.role === UserRole.PRINCIPAL && (
                            <div className="flex gap-2">
                                <button
                                    onClick={async () => {
                                        if (confirm(`Are you sure you want to ${teacher.isActive ? 'deactivate' : 'activate'} this teacher?`)) {
                                            await teacherService.updateStatus(teacher._id || (teacher as any).id, !teacher.isActive);
                                            window.location.reload();
                                        }
                                    }}
                                    className={`px-3 py-1 rounded-lg text-xs font-medium border ${teacher.isActive ? 'border-red-200 text-red-600 hover:bg-red-50' : 'border-green-200 text-green-600 hover:bg-green-50'}`}
                                >
                                    {teacher.isActive ? 'Deactivate' : 'Activate'}
                                </button>
                                <button onClick={onEdit} className="p-2 hover:bg-primary-50 text-primary-600 rounded-lg flex items-center gap-2 text-sm font-medium">
                                    <Edit2 className="h-4 w-4" /> Edit
                                </button>
                            </div>
                        )}
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X className="h-5 w-5" /></button>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    {/* Header */}
                    <div className="flex items-center gap-4">
                        <div className="h-16 w-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-2xl font-bold">
                            {teacher.fullName?.charAt(0)}
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-800">{teacher.fullName}</h3>
                            <p className="text-sm text-gray-500">{teacher.teacherId}</p>
                        </div>
                    </div>

                    {/* Info */}
                    <div className="space-y-3">
                        <DetailRow label="Email" value={teacher.email} />
                        <DetailRow label="Phone" value={teacher.phone || 'N/A'} />
                        <DetailRow label="Qualification" value={teacher.qualification || 'N/A'} />
                        <DetailRow label="Experience" value={teacher.experience ? `${teacher.experience} years` : 'N/A'} />
                        <DetailRow label="Employment" value={teacher.employmentType || 'permanent'} />
                    </div>

                    {/* Subjects */}
                    {teacher.subjects && teacher.subjects.length > 0 && (
                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Subjects</p>
                            <div className="flex flex-wrap gap-2">
                                {teacher.subjects.map((sub, i) => (
                                    <span key={i} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium">
                                        {sub}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Assigned Classes */}
                    {teacher.assignedClasses && teacher.assignedClasses.length > 0 && (
                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Assigned Classes</p>
                            <div className="space-y-2">
                                {teacher.assignedClasses.map((cls, i) => (
                                    <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                        <Briefcase className="h-4 w-4 text-gray-400" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">
                                                {cls.className || 'Class'} - Section {cls.section}
                                            </p>
                                            {cls.subject && <p className="text-xs text-gray-500">{cls.subject}</p>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div >
    );
};

const DetailRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="flex justify-between items-center py-2 border-b border-gray-50">
        <span className="text-sm text-gray-500">{label}</span>
        <span className="text-sm font-medium text-gray-800 capitalize">{value}</span>
    </div>
);

// ============ Add Teacher Modal ============

const AddTeacherModal: React.FC<{ onClose: () => void; onSuccess: () => void }> = ({ onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        email: '', password: '', fullName: '', phone: '',
        qualification: '', specialization: '', subjects: '',
        employmentType: 'permanent', experience: '',
        address: '', city: '', state: '', pincode: '',
        emergencyContact: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            await teacherService.createTeacher({
                ...formData,
                specialization: formData.specialization.split(',').map(s => s.trim()).filter(Boolean),
                subjects: formData.subjects.split(',').map(s => s.trim()).filter(Boolean),
                experience: parseInt(formData.experience) || 0,
            } as any);
            onSuccess();
        } catch (err: any) {
            setError(typeof err === 'string' ? err : err?.message || 'Failed to create teacher');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800">Add New Teacher</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <X className="h-5 w-5 text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
                    )}

                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Account</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                                <input name="email" type="email" required value={formData.email} onChange={handleChange} className="input-field" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                                <input name="password" type="password" required minLength={8} value={formData.password} onChange={handleChange} className="input-field" placeholder="Min 8 chars" />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Personal</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                                <input name="fullName" required minLength={3} value={formData.fullName} onChange={handleChange} className="input-field" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                                <input name="phone" required pattern="[0-9]{10}" value={formData.phone} onChange={handleChange} className="input-field" placeholder="10-digit Phone" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact *</label>
                                <input name="emergencyContact" required pattern="[0-9]{10}" value={formData.emergencyContact} onChange={handleChange} className="input-field" placeholder="10-digit Phone" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                                <input name="address" required minLength={5} value={formData.address} onChange={handleChange} className="input-field" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                                <input name="city" required minLength={2} value={formData.city} onChange={handleChange} className="input-field" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                                <input name="state" required minLength={2} value={formData.state} onChange={handleChange} className="input-field" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Pincode *</label>
                                <input name="pincode" required pattern="[0-9]{6}" value={formData.pincode} onChange={handleChange} className="input-field" placeholder="6-digit Pincode" />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Professional</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Qualification *</label>
                                <input name="qualification" required value={formData.qualification} onChange={handleChange}
                                    className="input-field" placeholder="e.g., M.Sc, B.Ed" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Experience (years) *</label>
                                <input name="experience" type="number" required min={0} value={formData.experience} onChange={handleChange} className="input-field" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Subjects (comma separated)</label>
                                <input name="subjects" value={formData.subjects} onChange={handleChange}
                                    className="input-field" placeholder="Math, Science" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Employment Type</label>
                                <select name="employmentType" value={formData.employmentType} onChange={handleChange} className="input-field">
                                    <option value="permanent">Permanent</option>
                                    <option value="contract">Contract</option>
                                    <option value="temporary">Temporary</option>
                                </select>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Specialization (comma separated)</label>
                                <input name="specialization" value={formData.specialization} onChange={handleChange}
                                    className="input-field" placeholder="Mathematics, Physics" />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button type="button" onClick={onClose}
                            className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={submitting}
                            className="px-5 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center gap-2">
                            {submitting ? 'Creating...' : <><UserPlus className="h-4 w-4" /> Create Teacher</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ============ Edit Teacher Modal ============

const EditTeacherModal: React.FC<{ teacher: Teacher; onClose: () => void; onSuccess: () => void }> = ({ teacher, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        fullName: teacher.fullName || '',
        phone: teacher.phone || '',
        qualification: teacher.qualification || '',
        experience: teacher.experience?.toString() || '0',
        subjects: teacher.subjects?.join(', ') || '',
        employmentType: teacher.employmentType || 'permanent',
        address: teacher.address || '',
        city: teacher.city || '',
        state: teacher.state || '',
        pincode: teacher.pincode || '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            await userService.updateUser(teacher._id || (teacher as any).id, {
                ...formData,
                experience: parseInt(formData.experience) || 0,
                subjects: formData.subjects.split(',').map(s => s.trim()).filter(Boolean),
            });
            onSuccess();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to update teacher');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800">Edit Teacher Details</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X className="h-5 w-5 text-gray-500" /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</div>}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium mb-1">Full Name</label>
                            <input name="fullName" value={formData.fullName} onChange={handleChange} className="w-full p-2 border rounded-lg" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Phone</label>
                            <input name="phone" value={formData.phone} onChange={handleChange} className="w-full p-2 border rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Employment Type</label>
                            <select name="employmentType" value={formData.employmentType} onChange={handleChange} className="w-full p-2 border rounded-lg">
                                <option value="permanent">Permanent</option>
                                <option value="contract">Contract</option>
                                <option value="temporary">Temporary</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Qualification</label>
                            <input name="qualification" value={formData.qualification} onChange={handleChange} className="w-full p-2 border rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Experience (years)</label>
                            <input name="experience" type="number" value={formData.experience} onChange={handleChange} className="w-full p-2 border rounded-lg" />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium mb-1">Subjects (comma separated)</label>
                            <input name="subjects" value={formData.subjects} onChange={handleChange} className="w-full p-2 border rounded-lg" />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium mb-1">Address</label>
                            <input name="address" value={formData.address} onChange={handleChange} className="w-full p-2 border rounded-lg" />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                        <button type="submit" disabled={submitting} className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 font-medium">
                            {submitting ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TeachersPage;
