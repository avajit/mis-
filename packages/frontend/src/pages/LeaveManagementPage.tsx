import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Plus } from 'lucide-react';
import { leaveService } from '../services/leave.service';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/user.types';

const LeaveManagementPage: React.FC = () => {
    const { user } = useAuth();
    const [leaves, setLeaves] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    // const [showApplyModal, setShowApplyModal] = useState(false);

    useEffect(() => {
        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        try {
            const res = user?.role === UserRole.PRINCIPAL
                ? await leaveService.getAllLeaves()
                : await leaveService.getLeaveHistory();
            setLeaves(res.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id: string, action: 'approve' | 'reject') => {
        const remarks = prompt(`Enter remarks for ${action}:`);
        if (remarks === null) return;
        try {
            if (action === 'approve') await leaveService.approveLeave(id, remarks);
            else await leaveService.rejectLeave(id, remarks);
            fetchLeaves();
        } catch (err) {
            alert('Action failed');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Leave Management</h1>
                    <p className="text-gray-500">Track and manage leave applications</p>
                </div>
                {user?.role === UserRole.TEACHER && (
                    <button
                        onClick={() => alert('Apply Leave form pending implementation')}
                        className="bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" /> Apply Leave
                    </button>
                )}
            </div>

            {loading ? (
                <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>
            ) : (
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Type</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Duration</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Reason</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                                {user?.role === UserRole.PRINCIPAL && <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {leaves.map((leave) => (
                                <tr key={leave._id}>
                                    <td className="px-6 py-4 capitalize">{leave.type}</td>
                                    <td className="px-6 py-4 text-sm">
                                        {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{leave.reason}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${leave.status === 'approved' ? 'bg-green-100 text-green-700' :
                                            leave.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {leave.status}
                                        </span>
                                    </td>
                                    {user?.role === UserRole.PRINCIPAL && leave.status === 'pending' && (
                                        <td className="px-6 py-4 flex gap-2">
                                            <button onClick={() => handleAction(leave._id, 'approve')} className="p-1 text-green-600 hover:bg-green-50 rounded"><CheckCircle className="h-5 w-5" /></button>
                                            <button onClick={() => handleAction(leave._id, 'reject')} className="p-1 text-red-600 hover:bg-red-50 rounded"><XCircle className="h-5 w-5" /></button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Apply Leave Modal would go here */}
        </div>
    );
};

export default LeaveManagementPage;
