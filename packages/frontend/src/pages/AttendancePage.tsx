import React, { useEffect, useState, useMemo } from 'react';
import { Calendar, Check, X, Clock, AlertCircle, CheckCircle2, Users, Download } from 'lucide-react';
import { attendanceService } from '../services/attendance.service';
import { classService } from '../services/class.service';
import { studentService } from '../services/student.service';
import api from '../services/api'; // Import api for blob request
import { AttendanceStatus, Student, UserRole } from '../types/user.types';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

interface StudentAttendanceRow {
  student: Student;
  status: AttendanceStatus;
  remarks: string;
}

const AttendancePage: React.FC = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState<Array<{ _id: string; className: string; sections: string[] }>>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [students, setStudents] = useState<StudentAttendanceRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [existingAttendance, setExistingAttendance] = useState(false);

  // Fetch classes
  useEffect(() => {
    if (user?.role === UserRole.STUDENT) return;
    const fetchClasses = async () => {
      try {
        const res = await classService.getClassesForDropdown();
        setClasses(res.data || []);
      } catch { /* ignore */ }
    };
    fetchClasses();
  }, [user]);

  const availableSections = useMemo(() => {
    if (!selectedClass) return [];
    const cls = classes.find(c => c._id === selectedClass);
    return cls?.sections || [];
  }, [selectedClass, classes]);

  // Fetch students when class+section selected
  useEffect(() => {
    if (!selectedClass || !selectedSection) {
      setStudents([]);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setMessage({ type: '', text: '' });
      try {
        // Check if attendance already marked
        const attendanceRes = await attendanceService.getClassAttendance(selectedClass, selectedSection, selectedDate);

        if (attendanceRes.data?.marked && attendanceRes.data?.attendance?.length > 0) {
          setExistingAttendance(true);
          // Map existing attendance data
          const rows: StudentAttendanceRow[] = attendanceRes.data.attendance.map((att: any) => ({
            student: att.student as Student,
            status: att.status,
            remarks: att.remarks || '',
          }));
          setStudents(rows);
        } else {
          setExistingAttendance(false);
          // Fetch students for the class
          const studentsRes = await studentService.getStudentsByClass(selectedClass, selectedSection);
          const rows: StudentAttendanceRow[] = (studentsRes.data || []).map((s: Student) => ({
            student: s,
            status: AttendanceStatus.PRESENT,
            remarks: '',
          }));
          setStudents(rows);
        }
      } catch (err: any) {
        // If no attendance yet, fetch students list
        try {
          setExistingAttendance(false);
          const studentsRes = await studentService.getStudentsByClass(selectedClass, selectedSection);
          const rows: StudentAttendanceRow[] = (studentsRes.data || []).map((s: Student) => ({
            student: s,
            status: AttendanceStatus.PRESENT,
            remarks: '',
          }));
          setStudents(rows);
        } catch {
          setMessage({ type: 'error', text: 'Failed to load students' });
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedClass, selectedSection, selectedDate]);

  const updateStatus = (index: number, status: AttendanceStatus) => {
    setStudents(prev => prev.map((row, i) =>
      i === index ? { ...row, status } : row
    ));
  };

  const markAllPresent = () => {
    setStudents(prev => prev.map(row => ({ ...row, status: AttendanceStatus.PRESENT })));
  };

  const handleSubmit = async () => {
    if (!selectedClass || !selectedSection || students.length === 0) return;

    setSubmitting(true);
    setMessage({ type: '', text: '' });
    try {
      await attendanceService.markBulkAttendance({
        classId: selectedClass,
        section: selectedSection,
        date: selectedDate,
        attendanceData: students.map(row => ({
          studentId: row.student._id || row.student.id,
          status: row.status,
          remarks: row.remarks || undefined,
        })),
      });
      setMessage({ type: 'success', text: `Attendance marked successfully for ${students.length} students!` });
      setExistingAttendance(true);
    } catch (err: any) {
      setMessage({ type: 'error', text: typeof err === 'string' ? err : 'Failed to mark attendance' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadReport = async (studentId?: string) => {
    const targetId = studentId || user?.id;
    if (!targetId) return;

    try {
      const response = await api.get(`/attendance/student/${targetId}/report`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `attendance_report_${targetId}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to download report' });
    }
  };

  const stats = useMemo(() => {
    const present = students.filter(s => s.status === AttendanceStatus.PRESENT).length;
    const absent = students.filter(s => s.status === AttendanceStatus.ABSENT).length;
    const late = students.filter(s => s.status === AttendanceStatus.LATE).length;
    const leave = students.filter(s => s.status === AttendanceStatus.LEAVE).length;
    return { present, absent, late, leave, total: students.length };
  }, [students]);

  const statusConfig = {
    [AttendanceStatus.PRESENT]: { icon: Check, color: 'bg-green-500', label: 'P', hoverBg: 'hover:bg-green-50' },
    [AttendanceStatus.ABSENT]: { icon: X, color: 'bg-red-500', label: 'A', hoverBg: 'hover:bg-red-50' },
    [AttendanceStatus.LATE]: { icon: Clock, color: 'bg-yellow-500', label: 'L', hoverBg: 'hover:bg-yellow-50' },
    [AttendanceStatus.LEAVE]: { icon: AlertCircle, color: 'bg-blue-500', label: 'Lv', hoverBg: 'hover:bg-blue-50' },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Attendance</h1>
        <p className="text-gray-500 mt-1">Mark and manage daily student attendance</p>
      </div>

      {user?.role === UserRole.STUDENT && (
        <div className="bg-white rounded-xl shadow-md p-6 flex items-center justify-between border-l-4 border-primary-600">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Your Attendance Report</h3>
            <p className="text-sm text-gray-500 mt-1">Get a detailed PDF of your attendance record for the current academic year.</p>
          </div>
          <button
            onClick={() => handleDownloadReport()}
            className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 font-bold"
          >
            <Download className="h-5 w-5" />
            Download PDF
          </button>
        </div>
      )}

      {/* Selectors */}
      <div className="bg-white rounded-xl shadow-md p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => { setSelectedClass(e.target.value); setSelectedSection(''); }}
              className="input-field"
            >
              <option value="">Select Class</option>
              {classes.map(cls => (
                <option key={cls._id} value={cls._id}>{cls.className}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Section</label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              disabled={!selectedClass}
              className="input-field disabled:opacity-50"
            >
              <option value="">Select Section</option>
              {availableSections.map(sec => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Message */}
      {message.text && (
        <div className={`px-4 py-3 rounded-lg flex items-center gap-2 ${message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' :
          'bg-red-50 border border-red-200 text-red-700'
          }`}>
          {message.type === 'success' ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          {message.text}
        </div>
      )}

      {/* Content */}
      {!selectedClass || !selectedSection ? (
        user?.role === UserRole.STUDENT ? (
          <div className="bg-white rounded-xl shadow-md p-16 text-center">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium text-gray-500">Your attendance records will appear here once marked by your teacher.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-md p-16 text-center">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium text-gray-500">Select a class and section to mark attendance</p>
          </div>
        )
      ) : loading ? (
        <div className="bg-white rounded-xl shadow-md flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
        </div>
      ) : students.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-16 text-center">
          <Users className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium text-gray-500">No students found in this class section</p>
        </div>
      ) : (
        <>
          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="bg-white rounded-xl shadow-sm p-4 text-center">
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Total</p>
            </div>
            <div className="bg-green-50 rounded-xl shadow-sm p-4 text-center border border-green-100">
              <p className="text-2xl font-bold text-green-700">{stats.present}</p>
              <p className="text-xs text-green-600 uppercase tracking-wider mt-1">Present</p>
            </div>
            <div className="bg-red-50 rounded-xl shadow-sm p-4 text-center border border-red-100">
              <p className="text-2xl font-bold text-red-700">{stats.absent}</p>
              <p className="text-xs text-red-600 uppercase tracking-wider mt-1">Absent</p>
            </div>
            <div className="bg-yellow-50 rounded-xl shadow-sm p-4 text-center border border-yellow-100">
              <p className="text-2xl font-bold text-yellow-700">{stats.late}</p>
              <p className="text-xs text-yellow-600 uppercase tracking-wider mt-1">Late</p>
            </div>
            <div className="bg-blue-50 rounded-xl shadow-sm p-4 text-center border border-blue-100">
              <p className="text-2xl font-bold text-blue-700">{stats.leave}</p>
              <p className="text-xs text-blue-600 uppercase tracking-wider mt-1">Leave</p>
            </div>
          </div>

          {/* Attendance Table */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">
                {existingAttendance ? 'Attendance (Already Marked)' : 'Mark Attendance'}
              </h2>
              <button
                onClick={markAllPresent}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
              >
                <CheckCircle2 className="h-4 w-4" /> Mark All Present
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">#</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Student</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Roll</th>
                    <th className="text-center px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {students.map((row, index) => (
                    <tr key={row.student._id || row.student.id || index} className="hover:bg-gray-50/50">
                      <td className="px-6 py-3 text-sm text-gray-500">{index + 1}</td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`h-9 w-9 rounded-full flex items-center justify-center font-semibold text-sm ${row.status === AttendanceStatus.PRESENT ? 'bg-green-100 text-green-700' :
                            row.status === AttendanceStatus.ABSENT ? 'bg-red-100 text-red-700' :
                              row.status === AttendanceStatus.LATE ? 'bg-yellow-100 text-yellow-700' :
                                'bg-blue-100 text-blue-700'
                            }`}>
                            {row.student.fullName?.charAt(0) || '?'}
                          </div>
                          <span className="font-medium text-gray-800">{row.student.fullName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-600">{row.student.rollNumber}</td>
                      <td className="px-6 py-3">
                        <div className="flex items-center justify-center gap-2">
                          {Object.entries(statusConfig).map(([status, config]) => {
                            const isActive = row.status === status;
                            return (
                              <button
                                key={status}
                                onClick={() => updateStatus(index, status as AttendanceStatus)}
                                className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold transition-all ${isActive
                                  ? `${config.color} text-white shadow-md scale-110`
                                  : `bg-gray-100 text-gray-400 ${config.hoverBg} hover:scale-105`
                                  }`}
                                title={status}
                              >
                                {config.label}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Submit */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex justify-end">
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center gap-2 shadow-md"
              >
                {submitting ? (
                  <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> Submitting...</>
                ) : (
                  <><CheckCircle2 className="h-4 w-4" /> Submit Attendance</>
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AttendancePage;