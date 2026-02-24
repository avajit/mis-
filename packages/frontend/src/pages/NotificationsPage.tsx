import React, { useEffect, useState } from 'react';
import { Bell, Check, Trash2, Clock, Inbox, Send, AlertTriangle, Info } from 'lucide-react';
import { notificationService } from '../services/notification.service';
import { useAuth } from '../context/AuthContext';
import { UserRole, Notification } from '../types/user.types';
import { format } from 'date-fns';

const NotificationsPage: React.FC = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showBroadcastModal, setShowBroadcastModal] = useState(false);
    const [broadcastData, setBroadcastData] = useState({
        title: '',
        message: '',
        priority: 'medium' as 'low' | 'medium' | 'high',
        type: 'announcement' as any
    });
    const [broadcastLoading, setBroadcastLoading] = useState(false);
    const [broadcastError, setBroadcastError] = useState('');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const res = await notificationService.getAll();
            setNotifications(res.data || []);
        } catch (err: any) {
            setError('Failed to load notifications');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleMarkAsRead = async (id: string) => {
        try {
            await notificationService.markAsRead(id);
            setNotifications(prev =>
                prev.map(n => n._id === id ? { ...n, read: true } : n)
            );
        } catch (err) {
            console.error('Failed to mark as read', err);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await notificationService.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        } catch (err) {
            console.error('Failed to mark all as read', err);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await notificationService.delete(id);
            setNotifications(prev => prev.filter(n => n._id !== id));
        } catch (err) {
            console.error('Failed to delete notification', err);
        }
    };

    const handleBroadcastSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBroadcastLoading(true);
        setBroadcastError('');
        try {
            await notificationService.sendBroadcast(broadcastData);
            setToast({ message: 'Broadcast sent successfully!', type: 'success' });
            setShowBroadcastModal(false);
            setBroadcastData({ title: '', message: '', priority: 'medium', type: 'announcement' as any });
            fetchNotifications();
            setTimeout(() => setToast(null), 3000);
        } catch (err: any) {
            setBroadcastError(err.response?.data?.error || 'Failed to send broadcast');
        } finally {
            setBroadcastLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary-100 rounded-xl text-primary-600">
                        <Bell className="h-6 w-6" />
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {user?.role === UserRole.PRINCIPAL && (
                        <button
                            onClick={() => setShowBroadcastModal(true)}
                            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 font-medium"
                        >
                            <Send className="h-4 w-4" />
                            Global Broadcast
                        </button>
                    )}
                    {notifications.some(n => !n.read) && (
                        <button
                            onClick={handleMarkAllRead}
                            className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center gap-2 transition-colors border border-primary-200 px-3 py-2 rounded-lg"
                        >
                            <Check className="h-4 w-4" />
                            Mark all read
                        </button>
                    )}
                </div>
            </div>

            {toast && (
                <div className={`p-4 rounded-lg flex items-center gap-2 ${toast.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                    {toast.type === 'success' ? <Check className="h-5 w-5" /> : <Info className="h-5 w-5" />}
                    {toast.message}
                </div>
            )}

            {error ? (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-center">
                    {error}
                </div>
            ) : notifications.length === 0 ? (
                <div className="bg-white rounded-xl shadow-md p-12 text-center flex flex-col items-center justify-center">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-4">
                        <Inbox className="h-10 w-10" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-600">No Notifications</h2>
                    <p className="text-gray-400 mt-2">You're all caught up! Check back later for updates.</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-md overflow-hidden divide-y divide-gray-100">
                    {notifications.map((notif) => (
                        <div
                            key={notif._id}
                            className={`p-5 flex items-start gap-4 transition-colors ${!notif.read ? 'bg-primary-50/30' : 'hover:bg-gray-50'
                                }`}
                        >
                            <div
                                className={`p-2 rounded-lg flex-shrink-0 ${notif.priority === 'high' ? 'bg-red-100 text-red-600' :
                                    notif.priority === 'medium' ? 'bg-orange-100 text-orange-600' :
                                        'bg-blue-100 text-blue-600'
                                    }`}
                            >
                                <Bell className="h-5 w-5" />
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                    <h3 className={`font-semibold truncate ${!notif.read ? 'text-gray-900' : 'text-gray-700'}`}>
                                        {notif.title}
                                    </h3>
                                    <div className="flex items-center text-xs text-gray-400 gap-2">
                                        <Clock className="h-3 w-3" />
                                        {notif.createdAt ? format(new Date(notif.createdAt), 'MMM d, h:mm a') : 'N/A'}
                                    </div>
                                </div>
                                <p className={`text-sm leading-relaxed ${!notif.read ? 'text-gray-700' : 'text-gray-500'}`}>
                                    {notif.message}
                                </p>

                                <div className="flex items-center gap-4 mt-3">
                                    {!notif.read && (
                                        <button
                                            onClick={() => handleMarkAsRead(notif._id)}
                                            className="text-xs font-semibold text-primary-600 hover:text-primary-700 transition-colors"
                                        >
                                            Mark as read
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(notif._id)}
                                        className="text-xs font-semibold text-red-500 hover:text-red-600 flex items-center gap-1 transition-colors"
                                    >
                                        <Trash2 className="h-3 w-3" />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Broadcast Modal */}
            {showBroadcastModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-lg flex items-center gap-2">
                                <Send className="h-5 w-5 text-primary-600" />
                                Send Global Broadcast
                            </h3>
                            <button onClick={() => setShowBroadcastModal(false)} className="text-gray-400 hover:text-gray-600">
                                <Clock className="h-6 w-6 rotate-45 transform" />
                            </button>
                        </div>
                        <form onSubmit={handleBroadcastSubmit} className="p-6 space-y-4">
                            {broadcastError && (
                                <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100 flex items-center gap-2">
                                    <AlertTriangle className="h-4 w-4" /> {broadcastError}
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Title</label>
                                <input
                                    required
                                    value={broadcastData.title}
                                    onChange={e => setBroadcastData(d => ({ ...d, title: e.target.value }))}
                                    placeholder="e.g. School Closure Announcement"
                                    className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Message</label>
                                <textarea
                                    required
                                    rows={4}
                                    value={broadcastData.message}
                                    onChange={e => setBroadcastData(d => ({ ...d, message: e.target.value }))}
                                    placeholder="Write your announcement here..."
                                    className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Priority</label>
                                    <select
                                        value={broadcastData.priority}
                                        onChange={e => setBroadcastData(d => ({ ...d, priority: e.target.value as any }))}
                                        className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none bg-white"
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High (Urgent)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
                                    <select
                                        value={broadcastData.type}
                                        onChange={e => setBroadcastData(d => ({ ...d, type: e.target.value as any }))}
                                        className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none bg-white"
                                    >
                                        <option value="announcement">Announcement</option>
                                        <option value="academic">Academic</option>
                                        <option value="system">System Update</option>
                                    </select>
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={broadcastLoading}
                                className="w-full py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2 shadow-lg shadow-primary-200"
                            >
                                {broadcastLoading ? 'Sending...' : <><Send className="h-5 w-5" /> Send Broadcast to All Users</>}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationsPage;
