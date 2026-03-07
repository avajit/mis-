import React, { useState, useEffect } from 'react';
import {
    Calendar,
    Plus,
    Filter,
    Clock,
    MapPin,
    BookOpen,
    ChevronRight,
    MoreVertical,
    ClipboardList,
    CalendarDays,
    AlertCircle,
    Hash,
    ArrowRight
} from 'lucide-react';
import examService, { Exam, ExamSchedule, ExamStatus, ExamType } from '../services/exam.service';
import { classService } from '../services/class.service';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/user.types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { format } from 'date-fns';

const ExamManagementPage: React.FC = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [exams, setExams] = useState<Exam[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [activeView, setActiveView] = useState<'exams' | 'timetable'>('exams');
    const [selectedClass, setSelectedClass] = useState<string>('');
    const [timetable, setTimetable] = useState<ExamSchedule[]>([]);

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const [examsRes, classesRes] = await Promise.all([
                examService.getExams(),
                classService.getAllClasses()
            ]);
            setExams(examsRes.data || []);
            setClasses(classesRes.data || []);

            if (user?.role === UserRole.STUDENT && (user as any).class) {
                fetchTimetable((user as any).class);
            }
        } catch (error) {
            console.error('Error fetching exam data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTimetable = async (classId: string) => {
        try {
            const res = await examService.getClassTimetable(classId, '2023-2024'); // Fixed for now
            setTimetable(res.data || []);
        } catch (error) {
            console.error('Error fetching timetable:', error);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Exam Management</h1>
                    <p className="text-gray-500 mt-1">Schedule examinations, manage timetables and seatings</p>
                </div>
                <div className="flex gap-3">
                    {user?.role !== UserRole.STUDENT && (
                        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 rounded-xl text-white hover:bg-indigo-700 transition-all font-medium shadow-md shadow-indigo-100">
                            <Plus size={18} />
                            New Examination
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs / Switcher */}
            <div className="flex p-1 bg-slate-100 rounded-2xl w-fit">
                <button
                    onClick={() => setActiveView('exams')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-semibold transition-all ${activeView === 'exams' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                        }`}
                >
                    <ClipboardList size={18} />
                    Exams Overview
                </button>
                <button
                    onClick={() => setActiveView('timetable')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-semibold transition-all ${activeView === 'timetable' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                        }`}
                >
                    <CalendarDays size={18} />
                    Timetable View
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Main Content Area */}
                <div className="lg:col-span-8 space-y-6">
                    {activeView === 'exams' ? (
                        <div className="grid grid-cols-1 gap-4">
                            {exams.length > 0 ? (
                                exams.map((exam) => (
                                    <ExamCard key={exam._id} exam={exam} />
                                ))
                            ) : (
                                <div className="bg-white rounded-3xl p-20 text-center border border-dashed border-gray-200">
                                    <Calendar className="mx-auto text-gray-300 mb-4" size={48} />
                                    <h3 className="text-lg font-medium text-gray-900">No Exams Scheduled</h3>
                                    <p className="text-gray-500">Create a new examination period to get started.</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 overflow-hidden">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold text-gray-900">Exam Timetable</h2>
                                <div className="flex items-center gap-3">
                                    <Filter size={18} className="text-gray-400" />
                                    <select
                                        className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                                        value={selectedClass}
                                        onChange={(e) => {
                                            setSelectedClass(e.target.value);
                                            fetchTimetable(e.target.value);
                                        }}
                                    >
                                        <option value="">Select Class</option>
                                        {classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {timetable.length > 0 ? (
                                    timetable.map((item) => (
                                        <TimetableRow key={item._id} item={item} />
                                    ))
                                ) : (
                                    <div className="py-12 text-center text-gray-500">
                                        Select a class to view its examination timetable.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar Area */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-indigo-900 rounded-3xl p-6 text-white shadow-xl shadow-indigo-100/50">
                        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                            <AlertCircle size={20} />
                            Important Deadlines
                        </h3>
                        <div className="space-y-4">
                            <div className="flex gap-4">
                                <div className="bg-indigo-800 p-3 rounded-2xl h-fit">
                                    <Clock className="text-indigo-300" size={20} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold">Marks Entry Deadline</p>
                                    <p className="text-xs text-indigo-300 mt-1">Half Yearly Exams - Grade 10</p>
                                    <p className="text-xs font-semibold mt-2 text-rose-300">Due in 2 days</p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="bg-indigo-800 p-3 rounded-2xl h-fit">
                                    <ClipboardList className="text-indigo-300" size={20} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold">Schedule Verification</p>
                                    <p className="text-xs text-indigo-300 mt-1">Annual Exams - All Classes</p>
                                    <p className="text-xs font-semibold mt-2 text-emerald-400">Completed</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                        <h3 className="font-bold text-gray-900 mb-4">Exam Types Guide</h3>
                        <div className="space-y-3">
                            <TypeBadge type={ExamType.PERIODIC} label="Periodic - 20%" />
                            <TypeBadge type={ExamType.HALF_YEARLY} label="Half Yearly - 40%" />
                            <TypeBadge type={ExamType.FINAL} label="Final - 100%" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Sub-components
const ExamCard: React.FC<{ exam: Exam }> = ({ exam }) => (
    <div className="group bg-white p-5 rounded-3xl border border-gray-100 hover:border-indigo-200 transition-all hover:shadow-lg hover:shadow-indigo-50/50 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex gap-5 items-center">
            <div className="bg-indigo-50 p-4 rounded-2xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                <Calendar size={24} />
            </div>
            <div>
                <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900 text-lg">{exam.name}</h3>
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${exam.status === ExamStatus.ONGOING ? 'bg-emerald-100 text-emerald-700' :
                        exam.status === ExamStatus.SCHEDULED ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                        {exam.status.replace('-', ' ')}
                    </span>
                </div>
                <p className="text-gray-500 text-sm mt-1">{exam.academicYear} • Term: {exam.term}</p>
            </div>
        </div>

        <div className="flex items-center gap-8 px-4 md:border-x border-gray-100">
            <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Start Date</p>
                <p className="text-sm font-bold text-gray-700 mt-2">{format(new Date(exam.startDate), 'MMM dd, yyyy')}</p>
            </div>
            <ArrowRight className="text-gray-300" size={16} />
            <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">End Date</p>
                <p className="text-sm font-bold text-gray-700 mt-2">{format(new Date(exam.endDate), 'MMM dd, yyyy')}</p>
            </div>
        </div>

        <div className="flex gap-2">
            <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                <MapPin size={20} />
            </button>
            <button className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-sm font-semibold hover:bg-indigo-600 hover:text-white transition-all">
                View Schedule
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-xl">
                <MoreVertical size={20} />
            </button>
        </div>
    </div>
);

const TimetableRow: React.FC<{ item: ExamSchedule }> = ({ item }) => (
    <div className="flex gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors group">
        <div className="flex flex-col items-center justify-center bg-indigo-50 text-indigo-600 rounded-2xl w-16 h-16 shrink-0 font-bold">
            <span className="text-[10px] uppercase leading-none mb-1 opacity-70">{format(new Date(item.date), 'MMM')}</span>
            <span className="text-lg leading-none">{format(new Date(item.date), 'dd')}</span>
        </div>
        <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
                <h4 className="font-bold text-gray-900 truncate">{item.subject}</h4>
                <span className="text-xs font-semibold text-gray-400">• {(item.exam as any)?.name}</span>
            </div>
            <div className="flex flex-wrap gap-y-1 gap-x-4 mt-1">
                <span className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Clock size={14} className="text-indigo-400" />
                    {item.startTime} - {item.endTime}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-gray-500">
                    <MapPin size={14} className="text-indigo-400" />
                    Room {item.roomNumber || 'TBD'}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Hash size={14} className="text-indigo-400" />
                    {item.maxMarks} Marks
                </span>
            </div>
        </div>
        <button className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-indigo-600 transition-all self-center">
            <ChevronRight size={20} />
        </button>
    </div>
);

const TypeBadge: React.FC<{ type: ExamType, label: string }> = ({ type, label }) => (
    <div className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
        <div className={`p-2 rounded-xl ${type === ExamType.FINAL ? 'bg-rose-50 text-rose-600' :
            type === ExamType.HALF_YEARLY ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
            }`}>
            <BookOpen size={16} />
        </div>
        <span className="text-xs font-bold text-gray-700">{label}</span>
    </div>
);

export default ExamManagementPage;
