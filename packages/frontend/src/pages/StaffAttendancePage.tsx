import React, { useEffect, useState } from 'react';
import { UserCheck, UserX, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { staffAttendanceService } from '../services/staffAttendance.service';
import { teacherService } from '../services/teacher.service';

const StaffAttendancePage: React.FC = () => {
    const [teachers, setTeachers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        fetchData();
    }, [date]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [teachersRes, attendanceRes] = await Promise.all([
                teacherService.getAllTeachers(),
                staffAttendanceService.getAttendance({ date })
            ]);

            const teacherList = teachersRes.data || [];
            const attendanceMap = new Map((attendanceRes.data || []).map((a: any) => [a.teacher._id || a.teacher, a]));

            setTeachers(teacherList.map(t => ({
                ...t,
                attendance: attendanceMap.get(t._id)
            })));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const markAttendance = async (teacherId: string, status: 'present' | 'absent' | 'late') => {
        try {
            await staffAttendanceService.markAttendance({ teacherId, date, status });
            fetchData();
        } catch (err) {
            alert('Marking attendance failed');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Staff Attendance</h1>
                    <p className="text-gray-500">Monitor and record teacher attendance</p>
                </div>
                <div className="flex items-center gap-2 bg-white p-2 rounded-lg shadow-sm border">
                    <CalendarIcon className="h-5 w-5 text-gray-400" />
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="bg-transparent border-none focus:ring-0 text-sm font-medium"
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>
            ) : (
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Teacher</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Mark Attendance</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {teachers.map((teacher) => (
                                <tr key={teacher._id}>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-800">{teacher.fullName}</div>
                                        <div className="text-xs text-gray-500">{teacher.teacherId}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {teacher.attendance ? (
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${teacher.attendance.status === 'present' ? 'bg-green-100 text-green-700' :
                                                teacher.attendance.status === 'late' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-red-100 text-red-700'
                                                }`}>
                                                {teacher.attendance.status}
                                            </span>
                                        ) : (
                                            <span className="text-xs text-gray-400italic">Not Marked</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 flex gap-2">
                                        <button onClick={() => markAttendance(teacher._id, 'present')} className="p-2 text-green-600 hover:bg-green-50 rounded-lg border border-green-200"><UserCheck className="h-4 w-4" /></button>
                                        <button onClick={() => markAttendance(teacher._id, 'late')} className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg border border-yellow-200"><Clock className="h-4 w-4" /></button>
                                        <button onClick={() => markAttendance(teacher._id, 'absent')} className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-red-200"><UserX className="h-4 w-4" /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default StaffAttendancePage;
