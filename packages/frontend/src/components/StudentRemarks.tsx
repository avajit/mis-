import React, { useEffect, useState } from 'react';
import { MessageSquare, Trash2, Plus } from 'lucide-react';
import { remarkService } from '../services/remark.service';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/user.types';

const StudentRemarksPage: React.FC<{ studentId: string }> = ({ studentId }) => {
    const { user } = useAuth();
    const [remarks, setRemarks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [newRemark, setNewRemark] = useState('');

    useEffect(() => {
        fetchRemarks();
    }, [studentId]);

    const fetchRemarks = async () => {
        try {
            const res = await remarkService.getStudentRemarks(studentId);
            setRemarks(res.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddRemark = async () => {
        if (!newRemark.trim()) return;
        try {
            await remarkService.addRemark({ studentId, content: newRemark, category: 'general' });
            setNewRemark('');
            fetchRemarks();
        } catch (err) {
            alert('Failed to add remark');
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Delete this remark?')) {
            try {
                await remarkService.deleteRemark(id);
                fetchRemarks();
            } catch (err) {
                alert('Delete failed');
            }
        }
    };

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary-600" /> Student Remarks
            </h3>

            {user?.role === UserRole.TEACHER && (
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newRemark}
                        onChange={(e) => setNewRemark(e.target.value)}
                        placeholder="Add a feedback or remark..."
                        className="flex-1 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                    <button
                        onClick={handleAddRemark}
                        className="bg-primary-600 text-white p-2 rounded-lg hover:bg-primary-700 transition-colors"
                    >
                        <Plus className="h-5 w-5" />
                    </button>
                </div>
            )}

            {loading ? (
                <div className="py-4 text-center text-gray-500">Loading...</div>
            ) : remarks.length === 0 ? (
                <div className="py-10 text-center text-gray-400 italic">No remarks found for this student.</div>
            ) : (
                <div className="space-y-3">
                    {remarks.map((r) => (
                        <div key={r._id} className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex justify-between items-start">
                            <div>
                                <p className="text-sm text-gray-800">{r.content}</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-xs font-medium text-primary-600">By {r.teacher?.fullName}</span>
                                    <span className="text-xs text-gray-400">• {new Date(r.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                            {user?.role === UserRole.TEACHER && user.id === r.teacher?._id && (
                                <button onClick={() => handleDelete(r._id)} className="text-red-400 hover:text-red-600 p-1">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default StudentRemarksPage;
