import React, { useState, useEffect } from 'react';
import { Monitor, Smartphone, Tablet, Globe, XCircle, LogOut, ShieldCheck, AlertCircle } from 'lucide-react';
import { authService } from '../services/auth.service';
import { Session } from '../types/user.types';
import LoadingSpinner from '../components/common/LoadingSpinner';

const SessionsPage: React.FC = () => {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    useEffect(() => {
        fetchSessions();
    }, []);

    const fetchSessions = async () => {
        try {
            setLoading(true);
            const res = await authService.getSessions();
            if (res.success) {
                setSessions(res.data);
            }
        } catch (err: any) {
            setError('Failed to fetch active sessions');
        } finally {
            setLoading(false);
        }
    };

    const handleRevoke = async (sessionId: string) => {
        try {
            setActionLoading(sessionId);
            const res = await authService.revokeSession(sessionId);
            if (res.success) {
                setSessions(sessions.filter(s => s._id !== sessionId));
            }
        } catch (err: any) {
            alert('Failed to revoke session');
        } finally {
            setActionLoading(null);
        }
    };

    const handleRevokeAll = async () => {
        if (!window.confirm('Are you sure you want to log out from all other devices?')) return;
        try {
            setActionLoading('all');
            const res = await authService.revokeAllSessions();
            if (res.success) {
                // Keep current session (it's actually the one we are on, but for simplicity we refetch)
                fetchSessions();
            }
        } catch (err: any) {
            alert('Failed to revoke all sessions');
        } finally {
            setActionLoading(null);
        }
    };

    const getDeviceIcon = (deviceInfo: string) => {
        const info = deviceInfo.toLowerCase();
        if (info.includes('iphone') || info.includes('android')) return <Smartphone className="h-6 w-6" />;
        if (info.includes('ipad') || info.includes('tablet')) return <Tablet className="h-6 w-6" />;
        return <Monitor className="h-6 w-6" />;
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Active Sessions</h1>
                    <p className="text-gray-500">Manage and logout from other devices.</p>
                </div>
                <button
                    onClick={handleRevokeAll}
                    disabled={actionLoading === 'all' || sessions.length <= 1}
                    className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors disabled:opacity-50"
                >
                    <LogOut className="h-4 w-4" />
                    <span>Logout all other devices</span>
                </button>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-md flex items-center space-x-3">
                    <AlertCircle className="h-5 w-5" />
                    <span>{error}</span>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-100">
                {sessions.map((session) => (
                    <div key={session._id} className="p-6 flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="p-3 bg-primary-50 text-primary-600 rounded-lg">
                                {getDeviceIcon(session.deviceInfo || '')}
                            </div>
                            <div>
                                <div className="flex items-center space-x-2">
                                    <span className="font-semibold text-gray-900">
                                        {session.deviceInfo || 'Unknown Device'}
                                    </span>
                                    {session.isValid && (
                                        <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                                            Active Now
                                        </span>
                                    )}
                                </div>
                                <div className="text-sm text-gray-500 flex flex-col sm:flex-row sm:space-x-4">
                                    <span className="flex items-center space-x-1">
                                        <Globe className="h-3 w-3" />
                                        <span>{session.ipAddress || 'Unknown IP'}</span>
                                    </span>
                                    <span className="flex items-center space-x-1">
                                        <ShieldCheck className="h-3 w-3" />
                                        <span>Last active: {new Date(session.lastActive).toLocaleString()}</span>
                                    </span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={() => handleRevoke(session._id)}
                            disabled={!!actionLoading}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors rounded-full hover:bg-red-50"
                            title="Logout this device"
                        >
                            <XCircle className="h-6 w-6" />
                        </button>
                    </div>
                ))}

                {sessions.length === 0 && (
                    <div className="p-12 text-center text-gray-500">
                        No active sessions found.
                    </div>
                )}
            </div>

            <div className="mt-8 p-6 bg-blue-50 rounded-xl border border-blue-100">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Security Tip</h3>
                <p className="text-blue-800 text-sm">
                    If you see a device or location you don't recognize, we recommend revoking that session immediately and changing your password.
                </p>
            </div>
        </div>
    );
};

export default SessionsPage;
