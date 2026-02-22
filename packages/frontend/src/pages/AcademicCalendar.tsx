import React, { useEffect, useState } from 'react';
import {
    Calendar as CalendarIcon,
    Plus,
    Trash2,
    Clock,
    Info,
    CalendarDays,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import academicService from '../services/academic.service';
import { useAuth } from '../context/AuthContext';
import { CalendarEvent, UserRole } from '../types/user.types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths } from 'date-fns';

const AcademicCalendar: React.FC = () => {
    const { user } = useAuth();
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: 'event' as any,
        startDate: format(new Date(), 'yyyy-MM-dd'),
        endDate: format(new Date(), 'yyyy-MM-dd'),
        isAllDay: true,
        academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`
    });

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            setLoading(true);
            const response = await academicService.getEvents();
            if (response.success && response.data) {
                setEvents(response.data);
            }
        } catch (error) {
            console.error('Error fetching events:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateEvent = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await academicService.createEvent(formData);
            if (response.success) {
                setShowModal(false);
                fetchEvents();
                setFormData({
                    title: '',
                    description: '',
                    type: 'event',
                    startDate: format(new Date(), 'yyyy-MM-dd'),
                    endDate: format(new Date(), 'yyyy-MM-dd'),
                    isAllDay: true,
                    academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`
                });
            }
        } catch (error) {
            console.error('Error creating event:', error);
        }
    };

    const handleDeleteEvent = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this event?')) return;
        try {
            const response = await academicService.deleteEvent(id);
            if (response.success) {
                fetchEvents();
            }
        } catch (error) {
            console.error('Error deleting event:', error);
        }
    };

    // Calendar logic
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const calendarDays = eachDayOfInterval({
        start: monthStart,
        end: monthEnd
    });

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'holiday': return 'bg-red-100 text-red-700 border-red-200';
            case 'exam': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'vacation': return 'bg-orange-100 text-orange-700 border-orange-200';
            default: return 'bg-blue-100 text-blue-700 border-blue-200';
        }
    };

    const getDayEvents = (day: Date) => {
        return events.filter(event => {
            const start = new Date(event.startDate);
            const end = new Date(event.endDate);
            // Simple date range check
            const checkDay = new Date(day);
            checkDay.setHours(0, 0, 0, 0);
            const checkStart = new Date(start);
            checkStart.setHours(0, 0, 0, 0);
            const checkEnd = new Date(end);
            checkEnd.setHours(0, 0, 0, 0);

            return checkDay >= checkStart && checkDay <= checkEnd;
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Academic Calendar</h1>
                    <p className="text-gray-500">View and manage school holidays, exams, and events.</p>
                </div>
                {user?.role === UserRole.PRINCIPAL && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
                    >
                        <Plus className="h-5 w-5" />
                        Add Event
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Calendar View */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                        <h2 className="text-lg font-semibold text-gray-900">
                            {format(currentMonth, 'MMMM yyyy')}
                        </h2>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                                className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                <ChevronLeft className="h-5 w-5 text-gray-600" />
                            </button>
                            <button
                                onClick={() => setCurrentMonth(new Date())}
                                className="px-3 py-1 text-sm font-medium text-primary-600 hover:bg-primary-50 rounded-md"
                            >
                                Today
                            </button>
                            <button
                                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                                className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                <ChevronRight className="h-5 w-5 text-gray-600" />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-7 border-b border-gray-100">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className="py-2 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">
                                {day}
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7">
                        {/* Empty cells for padding */}
                        {Array.from({ length: monthStart.getDay() }).map((_, i) => (
                            <div key={`empty-${i}`} className="min-h-[100px] p-2 border-b border-r border-gray-50 bg-gray-50/30"></div>
                        ))}

                        {calendarDays.map((day, idx) => {
                            const dayEvents = getDayEvents(day);
                            const isToday = isSameDay(day, new Date());

                            return (
                                <div
                                    key={idx}
                                    className={`min-h-[100px] p-2 border-b border-r border-gray-100 hover:bg-gray-50 transition-colors ${isToday ? 'bg-primary-50/30' : ''
                                        }`}
                                >
                                    <div className="flex items-center justify-between mb-1">
                                        <span className={`text-sm font-medium ${isToday ? 'bg-primary-600 text-white w-6 h-6 flex items-center justify-center rounded-full' : 'text-gray-700'
                                            }`}>
                                            {format(day, 'd')}
                                        </span>
                                    </div>
                                    <div className="space-y-1">
                                        {dayEvents.map(event => (
                                            <div
                                                key={event._id}
                                                className={`text-[10px] px-1.5 py-0.5 rounded border border-transparent truncate font-medium ${getTypeColor(event.type)}`}
                                                title={event.title}
                                            >
                                                {event.title}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Event Sidebar */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <Clock className="h-5 w-5 text-primary-500" />
                            Upcoming Events
                        </h3>
                        <div className="space-y-4">
                            {events.filter(e => new Date(e.startDate) >= new Date()).slice(0, 5).map(event => (
                                <div key={event._id} className="group flex gap-3 p-3 rounded-lg border border-gray-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all">
                                    <div className={`w-1 shrink-0 rounded-full ${event.type === 'holiday' ? 'bg-red-500' :
                                        event.type === 'exam' ? 'bg-purple-500' :
                                            event.type === 'vacation' ? 'bg-orange-500' : 'bg-blue-500'
                                        }`}></div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-medium text-gray-900 truncate">{event.title}</h4>
                                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                            <CalendarIcon className="h-3 w-3" />
                                            {format(new Date(event.startDate), 'MMM dd')} - {format(new Date(event.endDate), 'MMM dd')}
                                        </p>
                                    </div>
                                    {user?.role === UserRole.PRINCIPAL && (
                                        <button
                                            onClick={() => handleDeleteEvent(event._id)}
                                            className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            ))}
                            {events.length === 0 && (
                                <div className="text-center py-8">
                                    <CalendarDays className="h-12 w-12 text-gray-200 mx-auto mb-2" />
                                    <p className="text-gray-400 text-sm">No upcoming events</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-primary-600 to-indigo-700 rounded-xl shadow-lg p-5 text-white">
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                            <Info className="h-5 w-5" />
                            Did you know?
                        </h4>
                        <p className="text-sm text-primary-50/80">
                            The academic calendar helps you stay organized. Principals can schedule holidays and exams for the entire school.
                        </p>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-slide-up">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">Add New Event</h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <Plus className="h-6 w-6 text-gray-400 rotate-45" />
                            </button>
                        </div>
                        <form onSubmit={handleCreateEvent} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                    placeholder="e.g., Summer Vacation"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                    <select
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                                    >
                                        <option value="event">Event</option>
                                        <option value="holiday">Holiday</option>
                                        <option value="exam">Exam</option>
                                        <option value="vacation">Vacation</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg opacity-50 bg-gray-50"
                                        value={formData.academicYear}
                                        readOnly
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
                                        value={formData.startDate}
                                        onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
                                        value={formData.endDate}
                                        onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                                <textarea
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none resize-none"
                                    rows={3}
                                    placeholder="Describe the event..."
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="flex items-center gap-2 py-2">
                                <input
                                    type="checkbox"
                                    id="isAllDay"
                                    checked={formData.isAllDay}
                                    onChange={e => setFormData({ ...formData, isAllDay: e.target.checked })}
                                    className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                                />
                                <label htmlFor="isAllDay" className="text-sm text-gray-600">All day event</label>
                            </div>
                            <button
                                type="submit"
                                className="w-full py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 mt-2"
                            >
                                Save Event
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AcademicCalendar;
