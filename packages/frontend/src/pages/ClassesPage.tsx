import React, { useEffect, useState } from 'react';
import {
  BookOpen, Plus, Users, X, Edit2, Trash2,
  Layout, Book, ClipboardList, Settings,
  ArrowLeft, Search, Filter, Calendar, MoreVertical
} from 'lucide-react';
import { classService } from '../services/class.service';
import { teacherService } from '../services/teacher.service';
import { Class, Teacher, Section, ClassSubject } from '../types/user.types';

const ClassesPage: React.FC = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);
  const [academicYear, setAcademicYear] = useState('2025-2026');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'sections' | 'subjects' | 'students'>('overview');

  // Modal states
  const [showClassModal, setShowClassModal] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const res = await classService.getAllClasses(academicYear);
      setClasses(res.data || []);
      if (selectedClass) {
        const updated = res.data?.find(c => c._id === selectedClass._id);
        if (updated) setSelectedClass(updated);
      }
    } catch (err) {
      setError('Failed to fetch classes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchClasses(); }, [academicYear]);

  const filteredClasses = classes.filter(c =>
    c.className.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (selectedClass) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
        {/* Detail Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSelectedClass(null)}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Class {selectedClass.className}</h1>
                <p className="text-gray-500 flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4" /> {selectedClass.academicYear} |
                  <Users className="h-4 w-4" /> {selectedClass.totalStudents || 0} Students
                </p>
              </div>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <button
                onClick={() => { setEditingClass(selectedClass); setShowClassModal(true); }}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-200 transition-all font-medium"
              >
                <Settings className="h-4 w-4" /> Edit Class
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-100 mt-8">
            <TabButton
              active={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              icon={<Layout className="h-4 w-4" />}
              label="Overview"
            />
            <TabButton
              active={activeTab === 'sections'}
              onClick={() => setActiveTab('sections')}
              icon={<Plus className="h-4 w-4" />}
              label="Sections"
            />
            <TabButton
              active={activeTab === 'subjects'}
              onClick={() => setActiveTab('subjects')}
              icon={<Book className="h-4 w-4" />}
              label="Subjects"
            />
            <TabButton
              active={activeTab === 'students'}
              onClick={() => setActiveTab('students')}
              icon={<Users className="h-4 w-4" />}
              label="Students"
            />
          </div>
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {activeTab === 'overview' && <ClassOverview cls={selectedClass} />}
          {activeTab === 'sections' && <SectionManager classId={selectedClass._id} />}
          {activeTab === 'subjects' && <SubjectManager classId={selectedClass._id} />}
          {activeTab === 'students' && <ClassStudentList classId={selectedClass._id} />}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Class Management</h1>
          <p className="text-gray-500 mt-1">Advanced control for classes, sections, and subjects</p>
        </div>
        <button
          onClick={() => { setEditingClass(null); setShowClassModal(true); }}
          className="w-full md:w-auto flex items-center justify-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 font-bold"
        >
          <Plus className="h-5 w-5" /> Add New Class
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl animate-in fade-in duration-300">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search classes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="px-4 py-3 rounded-xl border-gray-200 outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50 font-medium"
          >
            <option value="2024-2025">2024-2025</option>
            <option value="2025-2026">2025-2026</option>
            <option value="2026-2027">2026-2027</option>
          </select>
          <button className="p-3 bg-gray-50 text-gray-500 rounded-xl hover:bg-gray-100 transition-colors border border-gray-100">
            <Filter className="h-5 w-5" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <div key={i} className="h-64 bg-gray-100 rounded-2xl animate-pulse"></div>)}
        </div>
      ) : filteredClasses.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-20 text-center">
          <div className="bg-primary-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <BookOpen className="h-10 w-10 text-primary-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">No Classes Found</h2>
          <p className="text-gray-500 mt-2 max-w-sm mx-auto">Try adjusting your filters or add a new class to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClasses.map(cls => (
            <ClassCard key={cls._id} cls={cls} onSelect={() => setSelectedClass(cls)} />
          ))}
        </div>
      )}

      {showClassModal && (
        <ClassFormModal
          editClass={editingClass}
          onClose={() => setShowClassModal(false)}
          onSuccess={() => { setShowClassModal(false); fetchClasses(); }}
        />
      )}
    </div>
  );
};

// =============== Helper Components ===============

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({
  active, onClick, icon, label
}) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-4 font-bold border-b-2 transition-all ${active
      ? 'border-primary-600 text-primary-600'
      : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'
      }`}
  >
    {icon}
    {label}
  </button>
);

const ClassCard: React.FC<{ cls: Class; onSelect: () => void }> = ({ cls, onSelect }) => (
  <div
    onClick={onSelect}
    className="group bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:shadow-primary-100/40 hover:-translate-y-1 transition-all cursor-pointer overflow-hidden"
  >
    <div className="h-32 bg-gradient-to-br from-primary-600 to-primary-700 p-6 flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <span className="px-3 py-1 bg-white/20 text-white text-xs font-bold rounded-lg backdrop-blur-md">
          {cls.academicYear}
        </span>
        <div className="p-2 bg-white/10 rounded-xl">
          <BookOpen className="h-5 w-5 text-white" />
        </div>
      </div>
      <h3 className="text-2xl font-black text-white">Class {cls.className}</h3>
    </div>
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500 font-medium">Students</span>
        <span className="font-bold text-gray-900">{cls.totalStudents || 0}</span>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500 font-medium">Teacher</span>
        <span className="font-bold text-gray-900 truncate max-w-[150px]">
          {typeof cls.classTeacher === 'object' ? (cls.classTeacher as any).fullName : 'Unassigned'}
        </span>
      </div>
      <div className="pt-4 flex gap-2">
        <span className="flex-grow h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-primary-500 w-1/2"></div>
        </span>
      </div>
    </div>
  </div>
);

const ClassOverview: React.FC<{ cls: Class }> = ({ cls }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
    <StatCard label="Total Students" value={cls.totalStudents || 0} icon={<Users />} color="primary" />
    <StatCard label="Sections" value={cls.sectionList?.length || 0} icon={<Layout />} color="purple" />
    <StatCard label="Attendance Rate" value="85%" icon={<ClipboardList />} color="green" />

    <div className="md:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold mb-4">Class Information</h3>
      <div className="grid grid-cols-2 gap-y-6">
        <InfoItem label="Default Room" value={cls.roomNumber || 'N/A'} />
        <InfoItem label="Default Capacity" value={cls.capacity || 40} />
        <InfoItem label="Class Teacher" value={typeof cls.classTeacher === 'object' ? (cls.classTeacher as any).fullName : 'Not Set'} />
        <InfoItem label="Academic Year" value={cls.academicYear} />
      </div>
    </div>

    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
      <div className="space-y-3">
        <button className="w-full py-3 px-4 bg-primary-50 text-primary-700 rounded-xl font-bold text-sm hover:bg-primary-100 transition-all flex items-center gap-2">
          <ClipboardList className="h-4 w-4" /> View Time Table
        </button>
        <button className="w-full py-3 px-4 bg-purple-50 text-purple-700 rounded-xl font-bold text-sm hover:bg-purple-100 transition-all flex items-center gap-2">
          <Users className="h-4 w-4" /> Bulk Student Transfer
        </button>
      </div>
    </div>
  </div>
);

const StatCard: React.FC<{ label: string; value: any; icon: React.ReactNode; color: string }> = ({ label, value, icon, color }) => {
  const colors: any = {
    primary: 'bg-primary-50 text-primary-600',
    purple: 'bg-purple-50 text-purple-600',
    green: 'bg-green-50 text-green-600'
  };
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${colors[color]}`}>
        {icon}
      </div>
      <p className="text-gray-500 text-sm font-medium">{label}</p>
      <h3 className="text-2xl font-black text-gray-900 mt-1">{value}</h3>
    </div>
  );
};

const InfoItem: React.FC<{ label: string; value: any }> = ({ label, value }) => (
  <div>
    <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{label}</p>
    <p className="text-gray-900 font-bold mt-1">{value}</p>
  </div>
);

// =============== Dedicated Managers (Simplified for first draft) ===============

const SectionManager: React.FC<{ classId: string }> = ({ classId }) => {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await classService.getSections(classId);
        setSections(res.data || []);
      } catch (err) {
        console.error('Failed to fetch sections:', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [classId]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
      <div className="p-6 border-b border-gray-50 flex justify-between items-center">
        <h3 className="text-lg font-bold">Manage Sections</h3>
        <button className="bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Section
        </button>
      </div>
      <div className="overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading sections...</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs font-bold text-gray-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">S.No</th>
                <th className="px-6 py-4">Section Name</th>
                <th className="px-6 py-4">Room No</th>
                <th className="px-6 py-4">Capacity</th>
                <th className="px-6 py-4">Students</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sections.map((sec, i) => (
                <tr key={sec._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-400">{i + 1}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-primary-50 text-primary-700 rounded-lg font-black">{sec.name}</span>
                  </td>
                  <td className="px-6 py-4 font-bold text-gray-700">{sec.roomNumber || 'TBD'}</td>
                  <td className="px-6 py-4 font-bold text-gray-700">{sec.capacity}</td>
                  <td className="px-6 py-4 font-bold text-gray-700">{sec.studentCount || 0}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-primary-50 text-gray-400 hover:text-primary-600 rounded-lg"><Edit2 className="h-4 w-4" /></button>
                      <button className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

const SubjectManager: React.FC<{ classId: string }> = ({ classId }) => {
  const [subjects, setSubjects] = useState<ClassSubject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await classService.getClassSubjects(classId);
        setSubjects(res.data || []);
      } catch (err) {
        console.error('Failed to fetch subjects:', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [classId]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
      <div className="p-6 border-b border-gray-50 flex justify-between items-center">
        <h3 className="text-lg font-bold">Subject Mapping</h3>
        <button className="bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
          <Book className="h-4 w-4" /> Map Subject
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6">
        {loading ? (
          <div className="col-span-2 p-8 text-center text-gray-500">Loading subjects mapping...</div>
        ) : subjects.length === 0 ? (
          <div className="col-span-2 p-8 text-center text-gray-500 border-2 border-dashed border-gray-100 rounded-2xl">No subjects mapped to this class yet.</div>
        ) : (
          subjects.map(sub => (
            <div key={sub._id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-center group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary-600 font-bold shadow-sm">
                  {(sub.subject as any).code || 'S'}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{(sub.subject as any).name}</p>
                  <p className="text-sm text-gray-500">{(sub.teacher as any).fullName}</p>
                </div>
              </div>
              <button className="p-2 opacity-0 group-hover:opacity-100 text-red-400 hover:bg-red-50 rounded-lg transition-all">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const ClassStudentList: React.FC<{ classId: string }> = ({ classId }) => {
  const [students, setStudents] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const res = await classService.getClassStudents(classId);
      setStudents(res.data || []);
    };
    fetch();
  }, [classId]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold">Students Enrolled</h3>
        <div className="text-sm text-gray-500">{students.length} Students Total</div>
      </div>
      <div className="space-y-4">
        {students.map(std => (
          <div key={std._id} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition-colors border-l-4 border-transparent hover:border-primary-500">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold">
                {std.fullName?.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-gray-900">{std.fullName}</p>
                <p className="text-xs text-gray-500">Roll: {std.rollNumber} | Class: {std.className}</p>
              </div>
            </div>
            <button className="p-2 text-gray-400 hover:text-primary-600"><MoreVertical className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

// =============== Modal (Placeholder for focus) ===============

const ClassFormModal: React.FC<{ editClass: Class | null; onClose: () => void; onSuccess: () => void }> = ({ editClass, onClose, onSuccess }) => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [formData, setFormData] = useState({
    className: editClass?.className || '',
    academicYear: editClass?.academicYear || '2025-2026',
    classTeacher: (editClass?.classTeacher as any)?._id || (editClass?.classTeacher as string) || '',
    roomNumber: editClass?.roomNumber || '',
    capacity: editClass?.capacity || 40
  });

  useEffect(() => {
    teacherService.getAllTeachers().then(res => setTeachers(res.data || []));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editClass) await classService.updateClass(editClass._id, formData as any);
      else await classService.createClass(formData as any);
      onSuccess();
    } catch (err) { alert('Operation failed'); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-2xl font-black text-gray-900">{editClass ? 'Edit Class' : 'New Class'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-xl transition-all"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Class Name</label>
            <select
              value={formData.className}
              onChange={e => setFormData({ ...formData, className: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
            >
              <option value="">Select Level</option>
              {['Nursery', 'KG', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Primary Class Teacher</label>
            <select
              value={formData.classTeacher}
              onChange={e => setFormData({ ...formData, classTeacher: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
            >
              <option value="">Select Teacher</option>
              {teachers.map(t => <option key={t._id} value={t._id}>{t.fullName}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Room No</label>
              <input
                value={formData.roomNumber}
                onChange={e => setFormData({ ...formData, roomNumber: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
                placeholder="101"
              />
            </div>
            <div>
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Academic Year</label>
              <input
                value={formData.academicYear}
                onChange={e => setFormData({ ...formData, academicYear: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
                placeholder="2025-2026"
              />
            </div>
          </div>
          <div className="pt-6">
            <button type="submit" className="w-full py-4 bg-primary-600 text-white rounded-2xl font-black shadow-xl shadow-primary-200 hover:bg-primary-700 hover:shadow-primary-300 transition-all">
              Save Class Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClassesPage;