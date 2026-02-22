import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, Calendar, BookOpen, User, Shield, TrendingUp } from 'lucide-react';
import { studentService } from '../services/student.service';
import { disciplineService } from '../services/discipline.service';
import { Student, DisciplineRecord } from '../types/user.types';
import { format } from 'date-fns';

const StudentProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [attendanceStats, setAttendanceStats] = useState<any>(null);
  const [recentAttendance, setRecentAttendance] = useState<any[]>([]);
  const [disciplineRecords, setDisciplineRecords] = useState<DisciplineRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await studentService.getStudentById(id);
        if (res.data) {
          setStudent(res.data.student);
          setAttendanceStats(res.data.attendanceStats);
          setRecentAttendance(res.data.recentAttendance || []);
        }
        // Fetch discipline records
        try {
          const discRes = await disciplineService.getByStudent(id, 1, 10);
          setDisciplineRecords(discRes.data || []);
        } catch { /* discipline might not exist */ }
      } catch (err: any) {
        setError(typeof err === 'string' ? err : 'Failed to load student details');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 text-lg">{error || 'Student not found'}</p>
        <button onClick={() => navigate('/students')} className="mt-4 text-primary-600 hover:underline">
          ← Back to Students
        </button>
      </div>
    );
  }

  const attendancePercentage = attendanceStats?.totalDays > 0
    ? Math.round((attendanceStats.presentDays / attendanceStats.totalDays) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate('/students')}
        className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors"
      >
        <ArrowLeft className="h-5 w-5" />
        <span className="font-medium">Back to Students</span>
      </button>

      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-8 py-8">
          <div className="flex items-center gap-6">
            <div className="h-20 w-20 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold text-white border-4 border-white/30">
              {student.fullName?.charAt(0) || '?'}
            </div>
            <div className="text-white">
              <h1 className="text-2xl font-bold">{student.fullName}</h1>
              <p className="text-primary-100 mt-1">Student ID: {student.studentId}</p>
              <div className="flex items-center gap-4 mt-2 text-primary-100 text-sm">
                <span>Class {student.className || 'N/A'} - Section {student.section}</span>
                <span>•</span>
                <span>Roll No. {student.rollNumber}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-x divide-gray-100">
          <div className="p-5 text-center">
            <p className="text-2xl font-bold text-gray-800">{attendanceStats?.totalDays || 0}</p>
            <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Total Days</p>
          </div>
          <div className="p-5 text-center">
            <p className="text-2xl font-bold text-green-600">{attendanceStats?.presentDays || 0}</p>
            <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Present</p>
          </div>
          <div className="p-5 text-center">
            <p className="text-2xl font-bold text-red-600">{attendanceStats?.absentDays || 0}</p>
            <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Absent</p>
          </div>
          <div className="p-5 text-center">
            <p className={`text-2xl font-bold ${attendancePercentage >= 75 ? 'text-green-600' : 'text-red-600'}`}>
              {attendancePercentage}%
            </p>
            <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Attendance</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Info */}
        <div className="bg-white rounded-xl shadow-md p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <User className="h-5 w-5 text-primary-600" />
            Personal Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={student.email} />
            <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={student.phone || 'Not provided'} />
            <InfoRow icon={<Calendar className="h-4 w-4" />} label="Date of Birth"
              value={student.dateOfBirth ? format(new Date(student.dateOfBirth), 'dd MMM yyyy') : 'N/A'} />
            <InfoRow icon={<User className="h-4 w-4" />} label="Gender" value={student.gender} />
            <InfoRow icon={<MapPin className="h-4 w-4" />} label="Address"
              value={[student.address, student.city, student.state, student.pincode].filter(Boolean).join(', ') || 'N/A'} />
            <InfoRow icon={<BookOpen className="h-4 w-4" />} label="Admission Date"
              value={student.admissionDate ? format(new Date(student.admissionDate), 'dd MMM yyyy') : 'N/A'} />
          </div>

          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mt-6 mb-3">Parent / Guardian</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoRow icon={<User className="h-4 w-4" />} label="Parent Name" value={student.parentName} />
            <InfoRow icon={<Phone className="h-4 w-4" />} label="Parent Phone" value={student.parentPhone} />
            <InfoRow icon={<Mail className="h-4 w-4" />} label="Parent Email" value={student.parentEmail} />
            <InfoRow icon={<Phone className="h-4 w-4" />} label="Emergency" value={student.emergencyContact || 'N/A'} />
          </div>
        </div>

        {/* Attendance Progress */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary-600" />
            Attendance Overview
          </h2>

          {/* Circular Progress */}
          <div className="flex justify-center mb-6">
            <div className="relative h-32 w-32">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 36 36">
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke="#e5e7eb" strokeWidth="3" />
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke={attendancePercentage >= 75 ? '#22c55e' : '#ef4444'}
                  strokeWidth="3"
                  strokeDasharray={`${attendancePercentage}, 100`} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-800">{attendancePercentage}%</span>
                <span className="text-xs text-gray-500">Attendance</span>
              </div>
            </div>
          </div>

          {/* Breakdown */}
          <div className="space-y-3">
            <StatBar label="Present" value={attendanceStats?.presentDays || 0} total={attendanceStats?.totalDays || 1} color="bg-green-500" />
            <StatBar label="Absent" value={attendanceStats?.absentDays || 0} total={attendanceStats?.totalDays || 1} color="bg-red-500" />
            <StatBar label="Late" value={attendanceStats?.lateDays || 0} total={attendanceStats?.totalDays || 1} color="bg-yellow-500" />
            <StatBar label="Leave" value={attendanceStats?.leaveDays || 0} total={attendanceStats?.totalDays || 1} color="bg-blue-500" />
          </div>
        </div>
      </div>

      {/* Recent Attendance */}
      {recentAttendance.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary-600" />
            Recent Attendance
          </h2>
          <div className="flex flex-wrap gap-2">
            {recentAttendance.slice(0, 30).map((att: any, i: number) => (
              <div key={i} className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold ${att.status === 'present' ? 'bg-green-100 text-green-700' :
                  att.status === 'absent' ? 'bg-red-100 text-red-700' :
                    att.status === 'late' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-blue-100 text-blue-700'
                }`} title={`${format(new Date(att.date), 'dd MMM')} - ${att.status}`}>
                {format(new Date(att.date), 'dd')}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Discipline Records */}
      {disciplineRecords.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary-600" />
            Discipline Records
          </h2>
          <div className="space-y-3">
            {disciplineRecords.map((record) => (
              <div key={record._id} className={`p-4 rounded-lg border-l-4 ${record.severity === 'critical' ? 'border-red-500 bg-red-50' :
                  record.severity === 'high' ? 'border-orange-500 bg-orange-50' :
                    record.severity === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                      'border-blue-500 bg-blue-50'
                }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium uppercase ${record.type === 'achievement' ? 'bg-green-100 text-green-700' :
                        record.type === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                      }`}>
                      {record.type}
                    </span>
                    <span className="text-sm font-medium text-gray-800">{record.description}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {record.resolved && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium">Resolved</span>
                    )}
                    <span className="text-xs text-gray-500">
                      {record.date ? format(new Date(record.date), 'dd MMM yyyy') : ''}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Helper Components
const InfoRow: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
    <div className="text-gray-400 mt-0.5">{icon}</div>
    <div>
      <p className="text-xs text-gray-500 uppercase tracking-wider">{label}</p>
      <p className="text-sm font-medium text-gray-800 capitalize">{value}</p>
    </div>
  </div>
);

const StatBar: React.FC<{ label: string; value: number; total: number; color: string }> = ({ label, value, total, color }) => {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium text-gray-800">{value} ({percentage}%)</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
};

export default StudentProfilePage;