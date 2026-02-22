import React, { useEffect, useState } from 'react';
import { Table as TableIcon, Clock, User, AlertCircle } from 'lucide-react';
import academicService from '../services/academic.service';
import { useAuth } from '../context/AuthContext';
import { Timetable, Student } from '../types/user.types';

const TimetablePage: React.FC = () => {
    const { user } = useAuth();
    const student = user as Student;
    const [timetable, setTimetable] = useState<Timetable[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedDay, setSelectedDay] = useState<string>('');

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

    useEffect(() => {
        const fetchTimetable = async () => {
            if (!student || !student.class || !student.section) return;

            try {
                setLoading(true);
                const res = await academicService.getTimetable(student.class as string, student.section);
                setTimetable(res.data || []);

                // Default to current day or Monday
                const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
                setSelectedDay(days.includes(currentDay) ? currentDay : 'monday');
            } catch (err: any) {
                setError(err?.message || 'Failed to fetch timetable');
            } finally {
                setLoading(false);
            }
        };

        fetchTimetable();
    }, [user]);

    const currentDaySchedule = timetable.find(t => t.dayOfWeek === selectedDay);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Class Timetable</h1>
                    <p className="text-gray-500 mt-1">Your weekly academic schedule and periods</p>
                </div>
                <div className="bg-white p-1.5 rounded-xl shadow-sm border border-gray-100 flex gap-1">
                    {days.map((day) => (
                        <button
                            key={day}
                            onClick={() => setSelectedDay(day)}
                            className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${selectedDay === day
                                ? 'bg-primary-600 text-white shadow-md'
                                : 'text-gray-500 hover:bg-gray-50'
                                }`}
                        >
                            {day.slice(0, 3)}
                        </button>
                    ))}
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    {error}
                </div>
            )}

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="bg-white rounded-xl h-20 animate-pulse border border-gray-100 shadow-sm"></div>
                    ))}
                </div>
            ) : !currentDaySchedule || currentDaySchedule.periods.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="h-20 w-20 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
                        <TableIcon className="h-10 w-10" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800">No schedule for {selectedDay}</h3>
                    <p className="text-gray-500 mt-2">Looks like a holiday or the schedule hasn't been uploaded.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-1 gap-4">
                    {currentDaySchedule.periods.map((period, idx) => (
                        <div
                            key={idx}
                            className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col md:flex-row items-center gap-6 hover:border-primary-200 transition-colors group"
                        >
                            <div className="flex items-center gap-4 min-w-[150px]">
                                <div className="h-12 w-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-lg">
                                    {idx + 1}
                                </div>
                                <div>
                                    <div className="flex items-center gap-1.5 text-gray-500 text-xs font-bold uppercase tracking-wider mb-0.5">
                                        <Clock className="h-3 w-3" />
                                        Period {idx + 1}
                                    </div>
                                    <p className="text-gray-800 font-bold">{period.time}</p>
                                </div>
                            </div>

                            <div className="flex-1 border-l-0 md:border-l border-gray-100 md:pl-8">
                                <h3 className="text-xl font-black text-gray-800 group-hover:text-primary-600 transition-colors lowercase first-letter:uppercase">
                                    {period.subject}
                                </h3>
                                <div className="flex items-center gap-2 mt-1 text-gray-500 text-sm">
                                    <User className="h-4 w-4 text-primary-400" />
                                    <span>{(period.teacher as any)?.fullName || 'Assigned Teacher'}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                    Ongoing
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )
            }
        </div >
    );
};

export default TimetablePage;
