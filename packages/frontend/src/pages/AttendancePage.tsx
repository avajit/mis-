import React, { useEffect, useState, useMemo } from 'react';
import { Calendar, Check, X, Clock, AlertCircle, CheckCircle2, Users, Download, Trash2 } from 'lucide-react';
import { attendanceService } from '../services/attendance.service';
import { classService } from '../services/class.service';
import { studentService } from '../services/student.service';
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

  // History state
  const [viewMode, setViewMode] = useState<'marking' | 'history'>(user?.role === UserRole.STUDENT ? 'history' : 'marking');
  const [history, setHistory] = useState<any[]>([]);
  const [attendanceStats, setAttendanceStats] = useState<any>(null);
  const [dateRange, setDateRange] = useState({
    from: format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd'),
    to: format(new Date(), 'yyyy-MM-dd')
  });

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

  const fetchHistoryAndStats = async () => {
    if (user?.role === UserRole.STUDENT) {
      setLoading(true);
      try {
        const [historyRes, statsRes] = await Promise.all([
          attendanceService.getStudentAttendance(user.id || (user as any)._id, dateRange.from, dateRange.to),
          attendanceService.getAttendanceStats(user.id || (user as any)._id)
        ]);
        setHistory(historyRes.data || []);
        setAttendanceStats(statsRes.data);
      } catch (err) {
        console.error('Failed to fetch history', err);
      } finally {
        setLoading(false);
      }
    } else if (selectedClass && selectedSection && viewMode === 'history') {
      setLoading(true);
      try {
        const reportRes = await attendanceService.getMonthlyReport(
          selectedClass,
          selectedSection,
          new Date(dateRange.from).getMonth() + 1,
          new Date(dateRange.from).getFullYear()
        );
        setHistory(reportRes.data || []);
      } catch (err) {
        console.error('Failed to fetch class report', err);
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (user?.role === UserRole.STUDENT || viewMode === 'history') {
      fetchHistoryAndStats();
    }
  }, [user, selectedClass, selectedSection, viewMode, dateRange]);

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
    const targetId = studentId || user?.id || (user as any)._id;
    if (!targetId) return;

    try {
      const blob = await attendanceService.downloadStudentReport(targetId);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `attendance_report_${targetId}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to download report' });
    }
  };

  const handleDeleteAttendance = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      await attendanceService.deleteAttendance(id);
      setMessage({ type: 'success', text: 'Record deleted successfully' });
      fetchHistoryAndStats();
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to delete record' });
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Attendance</h1>
          <p className="text-gray-500 mt-1">Mark and manage daily student attendance</p>
        </div>

        {user?.role !== UserRole.STUDENT && (
          <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-100">
            <button
              onClick={() => setViewMode('marking')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${viewMode === 'marking' ? 'bg-primary-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
                }`}
            >
              Marking Mode
            </button>
            <button
              onClick={() => setViewMode('history')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${viewMode === 'history' ? 'bg-primary-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
                }`}
            >
              History & Reports
            </button>
          </div>
        )}
      </div>

      {/* Stats Cards for History/Student Mode */}
      {(viewMode === 'history' || user?.role === UserRole.STUDENT) && attendanceStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                <Users className="h-5 w-5" />
              </div>
              <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Days</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{attendanceStats.totalDays}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-green-50 rounded-lg text-green-600">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Present</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{attendanceStats.presentDays}</p>
            <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
              <div
                className="bg-green-500 h-full rounded-full"
                style={{ width: `${attendanceStats.attendancePercentage}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-red-50 rounded-lg text-red-600">
                <X className="h-5 w-5" />
              </div>
              <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Absent</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{attendanceStats.absentDays}</p>
            <p className="text-xs text-red-500 mt-1">Action may be required</p>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary-100 rounded-lg text-primary-700">
                <Check className="h-5 w-5" />
              </div>
              <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">Attendance %</span>
            </div>
            <p className="text-2xl font-bold text-primary-600">{attendanceStats.attendancePercentage}%</p>
            <p className="text-xs text-gray-400 mt-1">Minimum 75% required</p>
          </div>
        </div>
      )}

      {/* Selectors */}
      <div className="bg-white rounded-xl shadow-md p-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          {user?.role !== UserRole.STUDENT && (
            <>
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
            </>
          )}

          {viewMode === 'marking' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input-field"
              />
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">From</label>
                <input
                  type="date"
                  value={dateRange.from}
                  onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">To</label>
                <input
                  type="date"
                  value={dateRange.to}
                  onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                  className="input-field"
                />
              </div>
            </>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => viewMode === 'history' ? fetchHistoryAndStats() : null}
              className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg hover:bg-gray-200 font-semibold"
            >
              Refresh
            </button>
            <button
              onClick={() => handleDownloadReport()}
              className="px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold flex items-center gap-2"
            >
              <Download className="h-4 w-4" /> PDF
            </button>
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
      {!selectedClass && !selectedSection && user?.role !== UserRole.STUDENT ? (
        <div className="bg-white rounded-xl shadow-md p-16 text-center border-2 border-dashed border-gray-100">
          <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-200" />
          <p className="text-lg font-medium text-gray-500">Select a class and section to view records</p>
        </div>
      ) : loading ? (
        <div className="bg-white rounded-xl shadow-md flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="text-sm font-medium text-gray-400">Loading attendance data...</p>
          </div>
        </div>
      ) : viewMode === 'marking' ? (
        <>
          {students.length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-16 text-center">
              <Users className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium text-gray-500">No students found in this class section</p>
            </div>
          ) : (
            <>
              {/* Marking Stats Bar */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div className="bg-white rounded-xl shadow-sm p-4 text-center border border-gray-100">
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

              {/* Mark Attendance Table */}
              <div className="bg-white rounded-2xl shadow-lg shadow-gray-100 overflow-hidden border border-gray-100">
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-50 bg-gray-50/30">
                  <div>
                    <h2 className="font-bold text-gray-800">
                      {existingAttendance ? 'Attendance (Already Marked)' : 'Mark Daily Attendance'}
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">Records for {format(new Date(selectedDate), 'MMMM dd, yyyy')}</p>
                  </div>
                  {!existingAttendance && (
                    <button
                      onClick={markAllPresent}
                      className="px-4 py-1.5 bg-primary-50 text-primary-600 rounded-lg text-sm font-semibold hover:bg-primary-100 transition-all flex items-center gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Mark All Present
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50/50">
                        <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">#</th>
                        <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Student Profile</th>
                        <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Roll No</th>
                        <th className="text-center px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Attendance Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {students.map((row, index) => (
                        <tr key={row.student._id || row.student.id || index} className="hover:bg-primary-50/20 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-400 font-medium">{index + 1}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm ${row.status === AttendanceStatus.PRESENT ? 'bg-green-100 text-green-700' :
                                row.status === AttendanceStatus.ABSENT ? 'bg-red-100 text-red-700' :
                                  row.status === AttendanceStatus.LATE ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-blue-100 text-blue-700'
                                }`}>
                                {row.student.fullName?.charAt(0) || '?'}
                              </div>
                              <div>
                                <p className="font-bold text-gray-800">{row.student.fullName}</p>
                                <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tighter">Student ID: {row.student.studentId || 'N/A'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 font-semibold">{row.student.rollNumber}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-center gap-3">
                              {Object.entries(statusConfig).map(([status, config]) => {
                                const isActive = row.status === status;
                                return (
                                  <button
                                    key={status}
                                    onClick={() => updateStatus(index, status as AttendanceStatus)}
                                    className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center text-[10px] font-bold transition-all ${isActive
                                      ? `${config.color} text-white shadow-lg ring-4 ring-offset-2 ring-transparent scale-105`
                                      : `bg-gray-50 text-gray-400 ${config.hoverBg} hover:bg-gray-100`
                                      }`}
                                    title={status}
                                  >
                                    <config.icon className="h-4 w-4 mb-0.5" />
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

                {/* Submit Toolbar */}
                <div className="px-8 py-6 border-t border-gray-100 bg-gray-50/20 flex items-center justify-between">
                  <p className="text-sm text-gray-500 font-medium">
                    Please double-check markers before submitting. Corrections can be made via History mode later.
                  </p>
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="px-8 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all disabled:opacity-50 flex items-center gap-2 shadow-xl shadow-primary-100 font-bold"
                  >
                    {submitting ? (
                      <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> Processing...</>
                    ) : (
                      <><CheckCircle2 className="h-5 w-5" /> Confirm & Save</>
                    )}
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      ) : (
        /* History & Reports View */
        <div className="space-y-6">
          {history.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-md p-20 text-center border border-gray-100">
              <Clock className="h-20 w-20 mx-auto mb-4 text-gray-200" />
              <h3 className="text-xl font-bold text-gray-800">No Records Found</h3>
              <p className="text-gray-500 mt-2">Try adjusting the date range or filters to see historical data.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/30 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-gray-800">Attendance History</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Records from {format(new Date(dateRange.from), 'MMM dd')} to {format(new Date(dateRange.to), 'MMM dd, yyyy')}</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50/50 text-left">
                      {user?.role === UserRole.STUDENT ? (
                        <>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Marked By</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Remarks</th>
                        </>
                      ) : (
                        <>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Student</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Summary (Present/Total)</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Attendance %</th>
                          <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Action</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {user?.role === UserRole.STUDENT
                      ? (history as any[]).map((rec, i) => (
                        <tr key={i} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 text-sm font-bold text-gray-700">
                            {format(new Date(rec.date), 'EEE, MMM dd, yyyy')}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm ${rec.status === AttendanceStatus.PRESENT ? 'bg-green-100 text-green-700 border border-green-200' :
                              rec.status === AttendanceStatus.ABSENT ? 'bg-red-100 text-red-700 border border-red-200' :
                                rec.status === AttendanceStatus.LATE ? 'bg-yellow-100 text-yellow-700 border border-yellow-200' :
                                  'bg-blue-100 text-blue-700 border border-blue-200'
                              }`}>
                              {rec.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                            {rec.markedBy?.fullName || 'N/A'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-400 italic">
                            {rec.remarks || '--'}
                          </td>
                          {user?.role === UserRole.PRINCIPAL && (
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => handleDeleteAttendance(rec._id || rec.id)}
                                className="p-2 text-red-400 hover:text-red-600 transition-colors"
                                title="Delete Record"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                      : (history as any[]).map((row, i) => {
                        const total = row.attendance?.length || 0;
                        const present = row.attendance?.filter((a: any) => a.status === AttendanceStatus.PRESENT).length || 0;
                        const percent = total > 0 ? Math.round((present / total) * 100) : 0;

                        return (
                          <tr key={i} className="hover:bg-primary-50/10 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-gray-100 flex items-center justify-center font-bold text-gray-500">
                                  {row.student?.fullName?.charAt(0)}
                                </div>
                                <p className="font-bold text-gray-800">{row.student?.fullName}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-center font-bold text-gray-700">
                              <span className="text-green-600">{present}</span> / <span className="text-gray-400">{total}</span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col items-center gap-1.5">
                                <span className={`text-xs font-bold ${percent >= 75 ? 'text-green-600' : 'text-red-600'}`}>
                                  {percent}%
                                </span>
                                <div className="w-24 bg-gray-100 h-1.5 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${percent >= 75 ? 'bg-green-500' : 'bg-red-500'}`}
                                    style={{ width: `${percent}%` }}
                                  ></div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => handleDownloadReport(row.student?._id)}
                                className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                                title="View Detailed Report"
                              >
                                <Download className="h-5 w-5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    }
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AttendancePage;