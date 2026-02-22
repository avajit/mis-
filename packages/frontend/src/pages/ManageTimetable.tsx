import React, { useEffect, useState } from 'react';
import {
    Calendar,
    Clock,
    Save,
    Plus,
    Trash2,
    AlertCircle,
    CheckCircle,
    BookOpen
} from 'lucide-react';
import academicService from '../services/academic.service';
import { classService } from '../services/class.service';
import { Timetable, Class } from '../types/user.types';

const ManageTimetable: React.FC = () => {
    const [classes, setClasses] = useState<Class[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSection, setSelectedSection] = useState('');
    const [timetable, setTimetable] = useState<Timetable[]>([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const res = await classService.getAllClasses();
            setClasses(res.data || []);
        } catch (err) {
            setError('Failed to load classes');
        } finally {
            setLoading(false);
        }
    };

    const fetchTimetable = async () => {
        if (!selectedClass || !selectedSection) return;
        try {
            setLoading(true);
            const res = await academicService.getTimetable(selectedClass, selectedSection);
            setTimetable(res.data || []);
        } catch (err) {
            setError('Failed to load timetable');
        } finally {
            setLoading(false);
        }
    };

    const handleAddPeriod = (day: typeof days[number]) => {
        const existingDay = timetable.find(t => t.dayOfWeek === day);
        if (existingDay) {
            const updatedTimetable = timetable.map(t => {
                if (t.dayOfWeek === day) {
                    return {
                        ...t,
                        periods: [...t.periods, { time: '09:00 AM', subject: '', teacher: '' }]
                    };
                }
                return t;
            });
            setTimetable(updatedTimetable);
        } else {
            setTimetable([...timetable, {
                _id: Math.random().toString(36).substr(2, 9),
                class: selectedClass,
                section: selectedSection,
                dayOfWeek: day,
                periods: [{ time: '09:00 AM', subject: '', teacher: '' }],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            } as any]);
        }
    };

    const handleUpdatePeriod = (day: string, index: number, field: string, value: string) => {
        const updatedTimetable = timetable.map(t => {
            if (t.dayOfWeek === day) {
                const updatedPeriods = [...t.periods];
                updatedPeriods[index] = { ...updatedPeriods[index], [field]: value };
                return { ...t, periods: updatedPeriods };
            }
            return t;
        });
        setTimetable(updatedTimetable);
    };

    const handleRemovePeriod = (day: string, index: number) => {
        const updatedTimetable = timetable.map(t => {
            if (t.dayOfWeek === day) {
                const updatedPeriods = t.periods.filter((_, i) => i !== index);
                return { ...t, periods: updatedPeriods };
            }
            return t;
        });
        setTimetable(updatedTimetable);
    };

    const handleSave = async () => {
        try {
            setIsSaving(true);
            setError('');
            // The backend updateTimetable usually takes Partial<Timetable> but it might need to be called per day or as an array
            // Assuming we update day by day for now as per the existing service method
            await Promise.all(timetable.map(t => academicService.updateTimetable(t)));
            setSuccess('Timetable updated successfully');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err?.message || 'Failed to save timetable');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Manage Timetable</h1>
                    <p className="text-gray-500 mt-1">Design and update weekly class schedules</p>
                </div>
                {timetable.length > 0 && (
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex items-center justify-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-lg hover:bg-primary-700 transition-all font-medium shadow-md active:scale-95 disabled:opacity-50"
                    >
                        <Save className="h-5 w-5" />
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                )}
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 flex-shrink-0" />
                    <p>{error}</p>
                </div>
            )}
            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 flex-shrink-0" />
                    <p>{success}</p>
                </div>
            )}

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-wrap items-end gap-6">
                <div className="flex-1 min-w-[200px]">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Class</label>
                    <select
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary-500/20"
                    >
                        <option value="">Select Class</option>
                        {classes.map(c => (
                            <option key={c._id} value={c._id}>{c.className}</option>
                        ))}
                    </select>
                </div>
                <div className="flex-1 min-w-[200px]">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Section</label>
                    <select
                        value={selectedSection}
                        onChange={(e) => setSelectedSection(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary-500/20"
                    >
                        <option value="">Select Section</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                    </select>
                </div>
                <button
                    onClick={fetchTimetable}
                    disabled={!selectedClass || !selectedSection || loading}
                    className="bg-primary-50 text-primary-700 border border-primary-200 px-6 py-2.5 rounded-lg hover:bg-primary-100 transition-all font-medium disabled:opacity-50"
                >
                    Load Timetable
                </button>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-white rounded-xl h-64 animate-pulse border border-gray-100 shadow-sm"></div>
                    ))}
                </div>
            ) : timetable.length === 0 && (selectedClass && selectedSection) ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="h-16 w-16 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Calendar className="h-8 w-8" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800">No periods scheduled</h3>
                    <p className="text-gray-500 mt-1 mb-6">Start by adding periods to each day of the week.</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        {days.map(day => (
                            <button
                                key={day}
                                onClick={() => handleAddPeriod(day)}
                                className="px-4 py-2 bg-gray-50 text-gray-700 border border-gray-200 rounded-lg hover:bg-primary-50 hover:text-primary-700 hover:border-primary-200 capitalize transition-all text-sm font-medium"
                            >
                                Add {day}
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {days.map(day => {
                        const dayData = timetable.find(t => t.dayOfWeek === day);
                        return (
                            <div key={day} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
                                <div className="px-6 py-4 bg-gray-50/50 border-b border-gray-100 flex justify-between items-center">
                                    <h3 className="text-lg font-bold text-gray-800 capitalize">{day}</h3>
                                    <button
                                        onClick={() => handleAddPeriod(day)}
                                        className="p-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </button>
                                </div>
                                <div className="p-4 space-y-4 flex-1">
                                    {dayData?.periods.length === 0 || !dayData ? (
                                        <p className="text-gray-400 text-sm italic text-center py-8">No periods scheduled</p>
                                    ) : (
                                        dayData.periods.map((period, idx) => (
                                            <div key={idx} className="bg-gray-50 rounded-xl p-4 space-y-3 relative group">
                                                <button
                                                    onClick={() => handleRemovePeriod(day, idx)}
                                                    className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                                <div className="flex gap-2">
                                                    <Clock className="h-4 w-4 mt-2 text-primary-500 shrink-0" />
                                                    <input
                                                        type="text"
                                                        value={period.time}
                                                        onChange={(e) => handleUpdatePeriod(day, idx, 'time', e.target.value)}
                                                        className="w-full bg-transparent border-b border-gray-200 focus:border-primary-500 outline-none text-sm py-1 font-medium"
                                                        placeholder="Time (e.g. 09:00 AM)"
                                                    />
                                                </div>
                                                <div className="flex gap-2">
                                                    <BookOpen className="h-4 w-4 mt-2 text-primary-500 shrink-0" />
                                                    <input
                                                        type="text"
                                                        value={period.subject}
                                                        onChange={(e) => handleUpdatePeriod(day, idx, 'subject', e.target.value)}
                                                        className="w-full bg-transparent border-b border-gray-200 focus:border-primary-500 outline-none text-sm py-1"
                                                        placeholder="Subject name"
                                                    />
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ManageTimetable;
