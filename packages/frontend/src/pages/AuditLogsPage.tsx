import React, { useEffect, useState, useCallback } from 'react';
import { Shield, Search, Filter, Clock, User as UserIcon, Activity, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { auditService } from '../services/audit.service';
import { format } from 'date-fns';

const AuditLogsPage: React.FC = () => {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [total, setTotal] = useState(0);
    const [filters, setFilters] = useState({
        userEmail: '',
        event: '',
        resource: '',
        startDate: '',
        endDate: ''
    });
    const [selectedLog, setSelectedLog] = useState<any>(null);

    const fetchLogs = useCallback(async () => {
        setLoading(true);
        try {
            const res = await auditService.getAllLogs({ ...filters, page, limit: 15 });
            setLogs(res.data || []);
            if (res.meta) {
                setTotalPages(res.meta.totalPages || 0);
                setTotal(res.meta.total || 0);
            }
        } catch (error) {
            console.error('Failed to fetch audit logs', error);
        } finally {
            setLoading(false);
        }
    }, [filters, page]);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setPage(1); // Reset to first page on filter change
    };

    const clearFilters = () => {
        setFilters({
            userEmail: '',
            event: '',
            resource: '',
            startDate: '',
            endDate: ''
        });
        setPage(1);
    };

    const getEventColor = (event: string) => {
        switch (event) {
            case 'create': return 'bg-green-100 text-green-700';
            case 'update': return 'bg-blue-100 text-blue-700';
            case 'delete': return 'bg-red-100 text-red-700';
            case 'login': return 'bg-purple-100 text-purple-700';
            case 'logout': return 'bg-gray-100 text-gray-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary-100 rounded-xl text-primary-600">
                        <Shield className="h-6 w-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Audit Center</h1>
                        <p className="text-sm text-gray-500">Monitor system activity and administrative actions</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-sm font-medium text-gray-500">Total Actions Recorded</p>
                    <p className="text-2xl font-bold text-primary-600">{total}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-6 rounded-xl shadow-md space-y-4">
                <div className="flex items-center gap-2 mb-2 font-semibold text-gray-700">
                    <Filter className="h-4 w-4" /> Filters
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">User Email</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                            <input
                                name="userEmail"
                                value={filters.userEmail}
                                onChange={handleFilterChange}
                                placeholder="Search email..."
                                className="w-full pl-9 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Event Type</label>
                        <select
                            name="event"
                            value={filters.event}
                            onChange={handleFilterChange}
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none bg-white appearance-none"
                        >
                            <option value="">All Events</option>
                            <option value="create">Create</option>
                            <option value="update">Update</option>
                            <option value="delete">Delete</option>
                            <option value="login">Login</option>
                            <option value="logout">Logout</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Resource</label>
                        <input
                            name="resource"
                            value={filters.resource}
                            onChange={handleFilterChange}
                            placeholder="e.g. Student, User"
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Start Date</label>
                        <input
                            type="date"
                            name="startDate"
                            value={filters.startDate}
                            onChange={handleFilterChange}
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                        />
                    </div>
                    <div className="flex items-end gap-2">
                        <div className="flex-1">
                            <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">End Date</label>
                            <input
                                type="date"
                                name="endDate"
                                value={filters.endDate}
                                onChange={handleFilterChange}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                        <button
                            onClick={clearFilters}
                            className="p-2 border rounded-lg hover:bg-gray-50 text-gray-500"
                            title="Clear All"
                        >
                            <Clock className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Logs Table */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Timestamp</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Resource</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                                            <span>Loading system logs...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                        No audit logs found matching your filters.
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-medium text-gray-900">{format(new Date(log.timestamp), 'dd MMM yyyy')}</span>
                                                <span className="text-xs text-gray-500">{format(new Date(log.timestamp), 'hh:mm:ss a')}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                                                    <UserIcon className="h-4 w-4" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-medium text-gray-900">{log.userEmail}</span>
                                                    <span className="text-xs text-gray-500 capitalize">{log.userRole}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${getEventColor(log.event)}`}>
                                                {log.event}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm text-gray-900 font-medium">{log.resource}</span>
                                                <span className="text-xs text-gray-400 font-mono">{log.resourceId?.slice(-8)}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => setSelectedLog(log)}
                                                className="p-2 hover:bg-white rounded-lg transition-colors text-primary-600"
                                                title="View Details"
                                            >
                                                <Info className="h-5 w-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 bg-gray-50 border-t flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                        Showing <span className="font-medium">{(page - 1) * 15 + 1}</span> to <span className="font-medium">{Math.min(page * 15, total)}</span> of <span className="font-medium">{total}</span> logs
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            disabled={page === 1}
                            onClick={() => setPage(p => p - 1)}
                            className="p-2 border rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <div className="text-sm font-medium text-gray-700">
                            Page {page} of {totalPages}
                        </div>
                        <button
                            disabled={page === totalPages}
                            onClick={() => setPage(p => p + 1)}
                            className="p-2 border rounded-lg bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Log Detail Modal */}
            {selectedLog && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden max-height-[90vh] flex flex-col">
                        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
                            <div>
                                <h3 className="font-bold text-lg flex items-center gap-2">
                                    <Activity className="h-5 w-5 text-primary-600" />
                                    Log Details
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">ID: {selectedLog._id}</p>
                            </div>
                            <button
                                onClick={() => setSelectedLog(null)}
                                className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                <Clock className="h-5 w-5 rotate-45 transform" />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-gray-50 rounded-lg">
                                    <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Client IP</p>
                                    <p className="text-sm font-mono mt-1">{selectedLog.ip}</p>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-lg">
                                    <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">User Agent</p>
                                    <p className="text-xs mt-1 truncate" title={selectedLog.userAgent}>{selectedLog.userAgent}</p>
                                </div>
                            </div>

                            <div>
                                <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-2">Changes Recorded</p>
                                <div className="bg-gray-900 rounded-xl p-4 overflow-x-auto">
                                    <pre className="text-green-400 text-xs font-mono">
                                        {JSON.stringify(selectedLog.changes || { message: "No data changes recorded for this event" }, null, 2)}
                                    </pre>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 border-t bg-gray-50 text-right">
                            <button
                                onClick={() => setSelectedLog(null)}
                                className="px-6 py-2 bg-gray-800 text-white rounded-lg font-bold hover:bg-gray-700 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AuditLogsPage;
