import React, { useEffect, useState, useCallback } from 'react';
import { Search, Filter, Shield, Power, Archive, Key, ChevronLeft, ChevronRight, X, GraduationCap, Trash2, Upload, BookOpen } from 'lucide-react';
import { userService, UserFilters } from '../services/user.service';
import { classService } from '../services/class.service';

interface UserData {
    _id: string;
    fullName: string;
    email: string;
    role: string;
    isActive: boolean;
    createdAt: string;
    class?: string;
    section?: string;
    studentId?: string;
    teacherId?: string;
    subjects?: string[];
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

type ModalType = 'role' | 'status' | 'resetPassword' | 'class' | 'subjects' | null;

const UsersManagementPage: React.FC = () => {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 });
    const [filters, setFilters] = useState<UserFilters>({ page: 1, limit: 20 });
    const [search, setSearch] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
    const [activeModal, setActiveModal] = useState<ModalType>(null);
    const [modalValue, setModalValue] = useState('');
    const [modalError, setModalError] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [showBulkModal, setShowBulkModal] = useState<'students' | 'teachers' | null>(null);
    const [bulkData, setBulkData] = useState('');
    const [bulkLoading, setBulkLoading] = useState(false);
    const [classModalData, setClassModalData] = useState({ classId: '', section: '', rollNumber: '' });
    const [classes, setClasses] = useState<any[]>([]);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const res = await userService.getUsers({ ...filters, search: search || undefined });
            setUsers(res.data || []);
            if (res.meta) setPagination(res.meta);
        } catch (err: any) {
            showToast(err.response?.data?.error || 'Failed to fetch users', 'error');
        } finally {
            setLoading(false);
        }
    }, [filters, search]);

    useEffect(() => {
        fetchUsers();
        classService.getClassesForDropdown().then(res => setClasses(res.data || [])).catch(console.error);
    }, [fetchUsers]);

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    const showToast = (message: string, type: 'success' | 'error') => setToast({ message, type });

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setFilters(f => ({ ...f, page: 1 }));
        fetchUsers();
    };

    const handleFilterChange = (key: string, value: string) => {
        setFilters(f => ({ ...f, [key]: value || undefined, page: 1 }));
    };

    const openModal = (user: UserData, type: ModalType) => {
        setSelectedUser(user);
        setActiveModal(type);
        setModalError('');
        if (type === 'role') setModalValue(user.role);
        else if (type === 'status') setModalValue(user.isActive ? 'active' : 'inactive');
        else setModalValue('');
    };

    const closeModal = () => {
        setSelectedUser(null);
        setActiveModal(null);
        setModalValue('');
        setModalError('');
    };

    const handleModalSubmit = async () => {
        if (!selectedUser) return;
        setActionLoading(true);
        setModalError('');
        try {
            switch (activeModal) {
                case 'role':
                    await userService.updateRole(selectedUser._id, modalValue);
                    showToast(`Role updated to ${modalValue}`, 'success');
                    break;
                case 'status':
                    await userService.updateStatus(selectedUser._id, modalValue === 'active');
                    showToast(`User ${modalValue === 'active' ? 'activated' : 'deactivated'}`, 'success');
                    break;
                case 'resetPassword':
                    if (modalValue.length < 8) { setModalError('Password must be at least 8 characters'); setActionLoading(false); return; }
                    await userService.resetUserPassword(selectedUser._id, modalValue);
                    showToast('Password reset successfully', 'success');
                    break;
                case 'class':
                    await userService.updateClass(selectedUser._id, classModalData.classId, classModalData.section, classModalData.rollNumber ? parseInt(classModalData.rollNumber) : undefined);
                    showToast('Class updated', 'success');
                    break;
                case 'subjects':
                    await userService.updateSubjects(selectedUser._id, modalValue.split(',').map(s => s.trim()));
                    showToast('Subjects updated', 'success');
                    break;
            }
            closeModal();
            fetchUsers();
        } catch (err: any) {
            setModalError(err.response?.data?.error || 'Action failed');
        } finally {
            setActionLoading(false);
        }
    };

    const handleArchive = async (user: UserData) => {
        if (!confirm(`Archive ${user.fullName}?`)) return;
        try {
            await userService.archiveUser(user._id);
            showToast(`${user.fullName} archived`, 'success');
            fetchUsers();
        } catch (err: any) {
            showToast(err.response?.data?.error || 'Archive failed', 'error');
        }
    };

    const handleDelete = async (user: UserData) => {
        if (!confirm(`Delete ${user.fullName}? This will deactivate their account.`)) return;
        try {
            await userService.deleteUser(user._id);
            showToast(`${user.fullName} deleted`, 'success');
            fetchUsers();
        } catch (err: any) {
            showToast(err.response?.data?.error || 'Delete failed', 'error');
        }
    };

    const roleBadge = (role: string) => {
        const colors: Record<string, string> = {
            principal: 'bg-purple-100 text-purple-800',
            teacher: 'bg-blue-100 text-blue-800',
            student: 'bg-green-100 text-green-800',
        };
        return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[role] || 'bg-gray-100 text-gray-800'}`}>{role}</span>;
    };

    const statusBadge = (isActive: boolean) => (
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {isActive ? 'Active' : 'Inactive'}
        </span>
    );

    return (
        <div className="space-y-6">
            {/* Toast */}
            {toast && (
                <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-white ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
                    {toast.message}
                </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
                    <p className="text-gray-500 mt-1">Manage all users, roles, and permissions</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setShowBulkModal('students')} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm">
                        <Upload className="h-4 w-4" /> Bulk Students
                    </button>
                    <button onClick={() => setShowBulkModal('teachers')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                        <Upload className="h-4 w-4" /> Bulk Teachers
                    </button>
                    <span className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium">
                        {pagination.total} users total
                    </span>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="bg-white rounded-lg shadow-md p-4 space-y-3">
                <div className="flex gap-3">
                    <form onSubmit={handleSearch} className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                    </form>
                    <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        <Filter className="h-4 w-4" /> Filters
                    </button>
                </div>

                {showFilters && (
                    <div className="flex gap-3 pt-2 border-t">
                        <select value={filters.role || ''} onChange={e => handleFilterChange('role', e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                            <option value="">All Roles</option>
                            <option value="principal">Principal</option>
                            <option value="teacher">Teacher</option>
                            <option value="student">Student</option>
                        </select>
                        <select value={filters.status || ''} onChange={e => handleFilterChange('status', e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                            <option value="">All Statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                )}
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-gray-500">Loading users...</div>
                ) : users.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">No users found</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">User</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Role</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">ID</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Joined</th>
                                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {users.map(user => (
                                    <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div>
                                                <p className="font-medium text-gray-800">{user.fullName}</p>
                                                <p className="text-sm text-gray-500">{user.email}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">{roleBadge(user.role)}</td>
                                        <td className="px-4 py-3">{statusBadge(user.isActive)}</td>
                                        <td className="px-4 py-3 text-sm text-gray-500 font-mono">
                                            {user.studentId || user.teacherId || '—'}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-500">
                                            {new Date(user.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                <button onClick={() => openModal(user, 'role')} title="Change Role" className="p-1.5 rounded hover:bg-purple-50 text-purple-600">
                                                    <Shield className="h-4 w-4" />
                                                </button>
                                                <button onClick={() => openModal(user, 'status')} title="Toggle Status" className="p-1.5 rounded hover:bg-blue-50 text-blue-600">
                                                    <Power className="h-4 w-4" />
                                                </button>
                                                <button onClick={() => openModal(user, 'resetPassword')} title="Reset Password" className="p-1.5 rounded hover:bg-amber-50 text-amber-600">
                                                    <Key className="h-4 w-4" />
                                                </button>
                                                {user.role === 'student' && (
                                                    <button onClick={() => openModal(user, 'class')} title="Change Class" className="p-1.5 rounded hover:bg-cyan-50 text-cyan-600">
                                                        <BookOpen className="h-4 w-4" />
                                                    </button>
                                                )}
                                                {user.role === 'teacher' && (
                                                    <button onClick={() => openModal(user, 'subjects')} title="Update Subjects" className="p-1.5 rounded hover:bg-green-50 text-green-600">
                                                        <GraduationCap className="h-4 w-4" />
                                                    </button>
                                                )}
                                                <button onClick={() => handleArchive(user)} title="Archive" className="p-1.5 rounded hover:bg-orange-50 text-orange-600">
                                                    <Archive className="h-4 w-4" />
                                                </button>
                                                <button onClick={() => handleDelete(user)} title="Delete" className="p-1.5 rounded hover:bg-red-50 text-red-600">
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t bg-gray-50">
                        <p className="text-sm text-gray-500">
                            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                        </p>
                        <div className="flex gap-2">
                            <button disabled={pagination.page <= 1} onClick={() => setFilters(f => ({ ...f, page: (f.page || 1) - 1 }))} className="px-3 py-1 border rounded text-sm disabled:opacity-50 hover:bg-white">
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button disabled={pagination.page >= pagination.totalPages} onClick={() => setFilters(f => ({ ...f, page: (f.page || 1) + 1 }))} className="px-3 py-1 border rounded text-sm disabled:opacity-50 hover:bg-white">
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Action Modal */}
            {activeModal && selectedUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-800">
                                {activeModal === 'role' && 'Change Role'}
                                {activeModal === 'status' && 'Change Status'}
                                {activeModal === 'resetPassword' && 'Reset Password'}
                                {activeModal === 'subjects' && 'Update Subjects'}
                            </h3>
                            <button onClick={closeModal} className="p-1 rounded hover:bg-gray-100"><X className="h-5 w-5" /></button>
                        </div>

                        <p className="text-sm text-gray-500">For: <strong>{selectedUser.fullName}</strong> ({selectedUser.email})</p>

                        {modalError && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{modalError}</div>}

                        {activeModal === 'role' && (
                            <select value={modalValue} onChange={e => setModalValue(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                                <option value="principal">Principal</option>
                                <option value="teacher">Teacher</option>
                                <option value="student">Student</option>
                            </select>
                        )}

                        {activeModal === 'status' && (
                            <select value={modalValue} onChange={e => setModalValue(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        )}

                        {activeModal === 'resetPassword' && (
                            <input type="password" placeholder="New password (min 8 chars)" value={modalValue} onChange={e => setModalValue(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
                        )}

                        {activeModal === 'subjects' && (
                            <div>
                                <label className="text-sm text-gray-600 mb-1 block">Subjects (comma-separated)</label>
                                <input
                                    type="text"
                                    placeholder="Math, Science, English"
                                    value={modalValue}
                                    onChange={e => setModalValue(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg"
                                />
                            </div>
                        )}

                        {activeModal === 'class' && (
                            <div className="space-y-3">
                                <div>
                                    <label className="text-sm text-gray-600 mb-1 block">Class</label>
                                    <select
                                        value={classModalData.classId}
                                        onChange={e => setClassModalData(d => ({ ...d, classId: e.target.value }))}
                                        className="w-full px-3 py-2 border rounded-lg bg-white"
                                    >
                                        <option value="">Select Class</option>
                                        {classes.map(c => (
                                            <option key={c._id} value={c._id}>{c.label} ({c.academicYear})</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-600 mb-1 block">Section</label>
                                    <select
                                        value={classModalData.section}
                                        onChange={e => setClassModalData(d => ({ ...d, section: e.target.value }))}
                                        className="w-full px-3 py-2 border rounded-lg bg-white"
                                        disabled={!classModalData.classId}
                                    >
                                        <option value="">Select Section</option>
                                        {classes.find(c => c._id === classModalData.classId)?.sections.map((s: string) => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-600 mb-1 block">Roll Number (optional)</label>
                                    <input type="number" placeholder="1" value={classModalData.rollNumber} onChange={e => setClassModalData(d => ({ ...d, rollNumber: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-2">
                            <button onClick={closeModal} className="px-4 py-2 border rounded-lg hover:bg-gray-50 text-sm">Cancel</button>
                            <button onClick={handleModalSubmit} disabled={actionLoading} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm">
                                {actionLoading ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Bulk Upload Modal */}
            {showBulkModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-800">
                                Bulk Create {showBulkModal === 'students' ? 'Students' : 'Teachers'}
                            </h3>
                            <button onClick={() => { setShowBulkModal(null); setBulkData(''); }} className="p-1 rounded hover:bg-gray-100"><X className="h-5 w-5" /></button>
                        </div>

                        <div className="bg-gray-50 rounded p-3 text-xs text-gray-600">
                            <p className="font-semibold mb-1">JSON or CSV (comma-separated headers):</p>
                            {showBulkModal === 'students' ? (
                                <p>fullName,email,password,dateOfBirth,classId,section,rollNumber</p>
                            ) : (
                                <p>fullName,email,password,employeeId,subjects(sep by |),qualification</p>
                            )}
                        </div>

                        <textarea
                            rows={8}
                            placeholder="Paste JSON array here..."
                            value={bulkData}
                            onChange={e => setBulkData(e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg font-mono text-sm"
                        />

                        <div className="flex justify-end gap-3">
                            <button onClick={() => { setShowBulkModal(null); setBulkData(''); }} className="px-4 py-2 border rounded-lg hover:bg-gray-50 text-sm">Cancel</button>
                            <button
                                disabled={bulkLoading || !bulkData.trim()}
                                onClick={async () => {
                                    setBulkLoading(true);
                                    try {
                                        let parsed;
                                        const trimmed = bulkData.trim();
                                        if (trimmed.startsWith('[')) {
                                            parsed = JSON.parse(trimmed);
                                        } else {
                                            // Simple CSV parser
                                            const lines = trimmed.split('\n');
                                            const headers = lines[0].split(',').map(h => h.trim());
                                            parsed = lines.slice(1).map(line => {
                                                const values = line.split(',').map(v => v.trim());
                                                const obj: any = {};
                                                headers.forEach((h, i) => {
                                                    if (h === 'subjects') obj[h] = values[i]?.split('|').map(s => s.trim()) || [];
                                                    else if (h === 'rollNumber') obj[h] = parseInt(values[i]);
                                                    else obj[h] = values[i];
                                                });
                                                return obj;
                                            });
                                        }

                                        if (!Array.isArray(parsed)) throw new Error('Must be an array of objects');
                                        const res = showBulkModal === 'students'
                                            ? await userService.bulkCreateStudents(parsed)
                                            : await userService.bulkCreateTeachers(parsed);
                                        showToast(`Processed ${parsed.length} items. Created: ${res.data?.summary?.created || 0}, Failed: ${res.data?.summary?.failed || 0}`, 'success');
                                        setShowBulkModal(null);
                                        setBulkData('');
                                        fetchUsers();
                                    } catch (err: any) {
                                        showToast(err.message || 'Error processing data', 'error');
                                    } finally {
                                        setBulkLoading(false);
                                    }
                                }}
                                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm"
                            >
                                {bulkLoading ? 'Creating...' : `Create ${showBulkModal === 'students' ? 'Students' : 'Teachers'}`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UsersManagementPage;
