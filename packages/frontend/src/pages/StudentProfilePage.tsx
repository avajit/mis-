import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, Calendar, BookOpen, User, Shield, TrendingUp, Camera, MoveHorizontal, X, Upload, Key, Edit2, FileText, Trash2, Plus, Download } from 'lucide-react';
import { studentService } from '../services/student.service';
import { uploadService } from '../services/upload.service';
import { disciplineService } from '../services/discipline.service';
import { Student, DisciplineRecord, UserRole, Teacher as ITeacherType } from '../types/user.types';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import userService from '../services/user.service';
import StudentRemarks from '../components/StudentRemarks';

// --- Main Page Component ---
const StudentProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  const [student, setStudent] = useState<Student | null>(null);
  const [attendanceStats, setAttendanceStats] = useState<any>(null);
  const [recentAttendance, setRecentAttendance] = useState<any[]>([]);
  const [disciplineRecords, setDisciplineRecords] = useState<DisciplineRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  // Tab & Module States
  const [activeTab, setActiveTab] = useState<'personal' | 'academic' | 'documents'>('personal');
  const [activeSubjects, setActiveSubjects] = useState<string[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [isEditingSubjects, setIsEditingSubjects] = useState(false);
  const [newSubject, setNewSubject] = useState('');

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

        // Optional loads
        try {
          const discRes = await disciplineService.getByStudent(id, 1, 10);
          setDisciplineRecords(discRes.data || []);
        } catch { /* ignored */ }

        try {
          const subRes = await studentService.getSubjects(id);
          setActiveSubjects(subRes.data || []);
          const docRes = await studentService.getDocuments(id);
          setDocuments(docRes.data || []);
        } catch { /* ignored */ }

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

  const isPrincipal = currentUser?.role === UserRole.PRINCIPAL;
  const isSelf = currentUser?._id === student?._id;

  const isAssignedTeacher = currentUser?.role === UserRole.TEACHER && student && (currentUser as ITeacherType).assignedClasses?.some(
    ac => ac.class === student.class && ac.section === student.section
  );

  const canManagePhoto = isPrincipal || isSelf || isAssignedTeacher;
  const canManageInfo = isPrincipal || isSelf || isAssignedTeacher;
  const canResetPassword = isPrincipal || isAssignedTeacher;
  const canTransfer = isPrincipal;

  return (
    <div className="space-y-6">
      {/* Header UI */}
      <button onClick={() => navigate('/students')} className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors">
        <ArrowLeft className="h-5 w-5" />
        <span className="font-medium">Back to Students</span>
      </button>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-8 py-8">
          <div className="flex items-center gap-6">
            <div className="h-20 w-20 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold text-white border-4 border-white/30 overflow-hidden">
              {student.profilePicture ? (
                <img src={student.profilePicture} alt="" className="h-full w-full object-cover" />
              ) : (
                student.fullName?.charAt(0) || '?'
              )}
            </div>
            <div className="text-white flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-2xl font-bold">{student.fullName}</h1>
                  <p className="text-primary-100 mt-1">Student ID: {student.studentId}</p>
                </div>
                <div className="flex gap-2">
                  {canManagePhoto && (
                    <button onClick={() => setShowPhotoModal(true)} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors" title="Change Photo">
                      <Camera className="h-5 w-5" />
                    </button>
                  )}
                  {canManageInfo && (
                    <button onClick={() => setShowEditModal(true)} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors" title="Edit Profile">
                      <Edit2 className="h-5 w-5" />
                    </button>
                  )}
                  {canResetPassword && (
                    <button onClick={() => setShowResetModal(true)} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors" title="Reset Password">
                      <Key className="h-5 w-5" />
                    </button>
                  )}
                  {canTransfer && (
                    <button onClick={() => setShowTransferModal(true)} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors" title="Transfer Student">
                      <MoveHorizontal className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4 mt-2 text-primary-100 text-sm">
                <span>Class {student.className || 'N/A'} - Section {student.section}</span>
                <span>•</span>
                <span>Roll No. {student.rollNumber}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-x divide-gray-100">
          <StatBox label="Total Days" value={attendanceStats?.totalDays || 0} />
          <StatBox label="Present" value={attendanceStats?.presentDays || 0} color="text-green-600" />
          <StatBox label="Absent" value={attendanceStats?.absentDays || 0} color="text-red-600" />
          <StatBox label="Attendance" value={`${attendancePercentage}%`} color={attendancePercentage >= 75 ? 'text-green-600' : 'text-red-600'} />
        </div>
      </div>

      {/* Tabs Layout */}
      <div className="flex border-b border-gray-200">
        <TabButton label="Personal Info" id="personal" active={activeTab} onClick={setActiveTab} />
        <TabButton label="Academic & Subjects" id="academic" active={activeTab} onClick={setActiveTab} />
        <TabButton label="Documents" id="documents" active={activeTab} onClick={setActiveTab} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {activeTab === 'personal' && (
          <>
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-primary-600" />
                  Personal Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={student.email} />
                  <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={student.phone || 'Not provided'} />
                  <InfoRow icon={<Calendar className="h-4 w-4" />} label="Date of Birth" value={student.dateOfBirth ? format(new Date(student.dateOfBirth), 'dd MMM yyyy') : 'N/A'} />
                  <InfoRow icon={<User className="h-4 w-4" />} label="Gender" value={student.gender} />
                  <InfoRow icon={<MapPin className="h-4 w-4" />} label="Address" value={[student.address, student.city, student.state, student.pincode].filter(Boolean).join(', ') || 'N/A'} />
                  <InfoRow icon={<BookOpen className="h-4 w-4" />} label="Admission Date" value={student.admissionDate ? format(new Date(student.admissionDate), 'dd MMM yyyy') : 'N/A'} />
                </div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mt-6 mb-3 px-2">Parent / Guardian</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InfoRow icon={<User className="h-4 w-4" />} label="Parent Name" value={student.parentName} />
                  <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={student.parentPhone} />
                  <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={student.parentEmail} />
                  <InfoRow icon={<Phone className="h-4 w-4" />} label="Emergency" value={student.emergencyContact || 'N/A'} />
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary-600" />Attendance Progress</h2>
                <div className="flex justify-center mb-6">
                  <CircularProgress percentage={attendancePercentage} />
                </div>
                <div className="space-y-3">
                  <StatBar label="Present" value={attendanceStats?.presentDays || 0} total={attendanceStats?.totalDays || 1} color="bg-green-500" />
                  <StatBar label="Absent" value={attendanceStats?.absentDays || 0} total={attendanceStats?.totalDays || 1} color="bg-red-500" />
                  <StatBar label="Late" value={attendanceStats?.lateDays || 0} total={attendanceStats?.totalDays || 1} color="bg-yellow-500" />
                  <StatBar label="Leave" value={attendanceStats?.leaveDays || 0} total={attendanceStats?.totalDays || 1} color="bg-blue-500" />
                </div>
              </div>
            </div>
            <div className="space-y-6">
              {recentAttendance.length > 0 && (
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><Calendar className="h-5 w-5 text-primary-600" />Recent History</h2>
                  <div className="flex flex-wrap gap-2">
                    {recentAttendance.slice(0, 20).map((att, i) => (
                      <div key={i} className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold ${att.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {format(new Date(att.date), 'dd')}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {disciplineRecords.length > 0 && (
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><Shield className="h-5 w-5 text-primary-600" />Records</h2>
                  <div className="space-y-3">
                    {disciplineRecords.map(r => (
                      <div key={r._id} className="p-3 bg-gray-50 rounded-lg border-l-4 border-primary-500">
                        <p className="text-xs font-bold uppercase text-gray-500">{r.type}</p>
                        <p className="text-sm text-gray-800 line-clamp-1">{r.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {/* Remarks Section */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <StudentRemarks studentId={id!} />
            </div>
          </>
        )}

        {activeTab === 'academic' && (
          <div className="lg:col-span-3 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary-600" />Assigned Subjects</h2>
                  {isPrincipal && !isEditingSubjects && (
                    <button onClick={() => setIsEditingSubjects(true)} className="text-sm text-primary-600 font-medium hover:underline">Manage</button>
                  )}
                </div>
                {isEditingSubjects ? (
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <input type="text" value={newSubject} onChange={e => setNewSubject(e.target.value)} placeholder="Subject name..." className="flex-1 p-2 border rounded-lg text-sm" />
                      <button onClick={() => { if (newSubject) { setActiveSubjects([...activeSubjects, newSubject]); setNewSubject(''); } }} className="bg-primary-600 text-white p-2 rounded-lg"><Plus className="h-4 w-4" /></button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeSubjects.map((s, i) => (
                        <span key={i} className="flex items-center gap-1 bg-gray-100 px-3 py-1 rounded-full text-sm">
                          {s} <X className="h-3 w-3 cursor-pointer hover:text-red-500" onClick={() => setActiveSubjects(activeSubjects.filter(it => it !== s))} />
                        </span>
                      ))}
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button onClick={() => setIsEditingSubjects(false)} className="px-4 py-1.5 text-sm border rounded-lg">Cancel</button>
                      <button onClick={async () => { try { await studentService.updateSubjects(id!, activeSubjects); setIsEditingSubjects(false); } catch { alert('Failed to update'); } }} className="px-4 py-1.5 text-sm bg-primary-600 text-white rounded-lg">Save</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {activeSubjects.length > 0 ? activeSubjects.map((s, i) => (
                      <span key={i} className="px-4 py-1.5 bg-primary-50 text-primary-700 rounded-full text-sm font-medium">{s}</span>
                    )) : <p className="text-gray-400 italic text-sm">No subjects assigned</p>}
                  </div>
                )}
              </div>
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary-600" />Academic Progress</h2>
                <div className="text-center py-10">
                  <p className="text-gray-500 text-sm">Exam history and performance analytics will be shown here.</p>
                  <button onClick={() => navigate('/results')} className="mt-4 text-primary-600 font-medium flex items-center justify-center gap-2 mx-auto">Open Results Center <ArrowLeft className="h-4 w-4 rotate-180" /></button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="lg:col-span-3 bg-white rounded-xl shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><FileText className="h-5 w-5 text-primary-600" />Documents</h2>
              {isPrincipal && (
                <button onClick={() => {
                  const name = prompt('Name:');
                  const url = prompt('URL:');
                  if (name && url) studentService.uploadDocument(id!, { name, url, type: 'other' }).then(r => { if (r.data) setDocuments(r.data); });
                }} className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                  <Upload className="h-4 w-4" /> Upload
                </button>
              )}
            </div>
            {documents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {documents.map(d => (
                  <div key={d._id} className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between group">
                    <div>
                      <p className="text-sm font-bold text-gray-800">{d.name}</p>
                      <p className="text-[10px] text-gray-400 uppercase">{format(new Date(d.uploadedAt), 'dd MMM yyyy')}</p>
                    </div>
                    <div className="flex gap-2">
                      <a href={d.url} target="_blank" rel="noreferrer" className="p-2 bg-white rounded-lg hover:text-primary-600"><Download className="h-4 w-4" /></a>
                      {isPrincipal && <button onClick={() => { if (confirm('Delete?')) studentService.deleteDocument(id!, d._id).then(r => setDocuments(r.data || [])); }} className="p-2 bg-white rounded-lg hover:text-red-500"><Trash2 className="h-4 w-4" /></button>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (<div className="text-center py-16 text-gray-400 italic">No documents uploaded</div>)}
          </div>
        )}
      </div>

      {/* Modals */}
      {showPhotoModal && <PhotoModal onClose={() => setShowPhotoModal(false)} onUpdate={url => setStudent(p => p ? { ...p, profilePicture: url } : null)} />}
      {showEditModal && student && <EditProfileModal student={student} onClose={() => setShowEditModal(false)} onSuccess={s => setStudent(s)} />}
      {showResetModal && student && <ResetPasswordModal student={student} onClose={() => setShowResetModal(false)} />}
      {showTransferModal && student && <TransferModal student={student} onClose={() => setShowTransferModal(false)} />}
    </div>
  );
};

// --- Helper Components (Defined outside main component) ---

const StatBox: React.FC<{ label: string; value: any; color?: string }> = ({ label, value, color = 'text-gray-800' }) => (
  <div className="p-5 text-center">
    <p className={`text-2xl font-bold ${color}`}>{value}</p>
    <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">{label}</p>
  </div>
);

const TabButton: React.FC<{ label: string; id: string; active: string; onClick: (id: any) => void }> = ({ label, id, active, onClick }) => (
  <button
    onClick={() => onClick(id)}
    className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${active === id ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
  >
    {label}
  </button>
);

const InfoRow: React.FC<{ icon: any; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
    <div className="text-gray-400 mt-0.5">{icon}</div>
    <div>
      <p className="text-xs text-gray-500 uppercase tracking-wider">{label}</p>
      <p className="text-sm font-medium text-gray-800 capitalize">{value}</p>
    </div>
  </div>
);

const StatBar: React.FC<{ label: string; value: number; total: number; color: string }> = ({ label, value, total, color }) => {
  const percentage = Math.round((value / total) * 100);
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600 font-medium">{label}</span>
        <span className="text-gray-500">{value} ({percentage}%)</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  );
};

const CircularProgress: React.FC<{ percentage: number }> = ({ percentage }) => (
  <div className="relative h-32 w-32">
    <svg className="h-32 w-32 -rotate-90" viewBox="0 0 36 36">
      <circle cx="18" cy="18" r="16" fill="none" stroke="#e5e7eb" strokeWidth="3" />
      <circle cx="18" cy="18" r="16" fill="none" stroke={percentage >= 75 ? '#22c55e' : '#ef4444'} strokeWidth="3" strokeDasharray={`${percentage} 100`} strokeLinecap="round" />
    </svg>
    <div className="absolute inset-0 flex flex-col items-center justify-center">
      <span className="text-2xl font-bold text-gray-800">{percentage}%</span>
      <span className="text-[10px] text-gray-500 uppercase font-bold">Attendance</span>
    </div>
  </div>
);

// --- Modals ---

const EditProfileModal: React.FC<{ student: Student; onClose: () => void; onSuccess: (s: Student) => void }> = ({ student, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({ ...student });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await userService.updateUser(student._id || (student as any).id, formData);
      onSuccess(res.data);
      onClose();
    } catch { alert('Update failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50 rounded-t-2xl">
          <h3 className="font-bold">Edit Information</h3>
          <X className="h-5 w-5 cursor-pointer" onClick={onClose} />
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <input className="w-full p-2 border rounded-lg" value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} placeholder="Full Name" />
          <input className="w-full p-2 border rounded-lg" value={formData.phone || ''} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="Phone" />
          <button type="submit" disabled={loading} className="w-full bg-primary-600 text-white py-3 rounded-xl font-bold">{loading ? 'Saving...' : 'Save'}</button>
        </form>
      </div>
    </div>
  );
};

const ResetPasswordModal: React.FC<{ student: Student; onClose: () => void }> = ({ student, onClose }) => {
  const [pwd, setPwd] = useState('');
  const [loading, setLoading] = useState(false);
  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await userService.resetUserPassword(student._id || (student as any).id, pwd);
      alert('Password reset!');
      onClose();
    } catch { alert('Failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm">
        <div className="p-6 border-b flex justify-between items-center rounded-t-2xl">
          <h3 className="font-bold">Reset Password</h3>
          <X className="h-5 w-5 cursor-pointer" onClick={onClose} />
        </div>
        <form onSubmit={handleReset} className="p-6 space-y-4">
          <input type="password" required minLength={6} className="w-full p-2 border rounded-lg" value={pwd} onChange={e => setPwd(e.target.value)} placeholder="New password" />
          <button type="submit" disabled={loading} className="w-full bg-red-600 text-white py-3 rounded-xl font-bold">Reset</button>
        </form>
      </div>
    </div>
  );
};

const PhotoModal: React.FC<{ onClose: () => void; onUpdate: (url: string) => void }> = ({ onClose, onUpdate }) => {
  const [uploading, setUploading] = useState(false);
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md">
        <div className="p-6 border-b flex justify-between items-center">
          <h3 className="font-bold">Change Photo</h3>
          <X className="h-5 w-5 cursor-pointer" onClick={onClose} />
        </div>
        <div className="p-10">
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50">
            {uploading ? <div className="animate-spin h-6 w-6 border-b-2 border-primary-600" /> : <Upload className="h-8 w-8 text-gray-400" />}
            <input type="file" className="hidden" accept="image/*" onChange={async e => {
              const f = e.target.files?.[0]; if (!f) return;
              setUploading(true);
              try {
                const r = await uploadService.uploadProfilePicture(f);
                if (r.success && r.data) { onUpdate(r.data.url); onClose(); }
              } catch { alert('Upload failed'); }
              finally { setUploading(false); }
            }} />
          </label>
        </div>
      </div>
    </div>
  );
};

const TransferModal: React.FC<{ student: Student; onClose: () => void }> = ({ student, onClose }) => {
  const [data, setData] = useState({ newClassId: '', newSection: '', newRollNumber: student.rollNumber || 0 });
  const [loading, setLoading] = useState(false);
  const handleXfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await studentService.transferStudent(student._id || (student as any).id, data);
      window.location.reload();
    } catch { alert('Transfer failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold">Transfer Student</h3>
          <X className="h-5 w-5 cursor-pointer" onClick={onClose} />
        </div>
        <form onSubmit={handleXfer} className="space-y-4">
          <input required className="w-full p-2 border rounded-lg" value={data.newClassId} onChange={e => setData({ ...data, newClassId: e.target.value })} placeholder="New Class ID" />
          <input required className="w-full p-2 border rounded-lg" value={data.newSection} onChange={e => setData({ ...data, newSection: e.target.value })} placeholder="New Section" />
          <button type="submit" disabled={loading} className="w-full bg-primary-600 text-white py-3 rounded-lg font-bold">Transfer</button>
        </form>
      </div>
    </div>
  );
};

export default StudentProfilePage;