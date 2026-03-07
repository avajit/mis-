import React, { useEffect, useState } from 'react';
import {
  BookOpen, Plus, Users, X, Edit2, Trash2,
  Layout, Book, Settings,
  ArrowLeft, Search, Filter, Calendar, MoreVertical,
  GraduationCap, MapPin
} from 'lucide-react';
import { classService } from '../services/class.service';
import { teacherService } from '../services/teacher.service';
import { subjectService } from '../services/subject.service';
import { studentService } from '../services/student.service';
import { Class, Teacher, Section, ClassSubject, Student } from '../types/user.types';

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
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [selectedClassStats, setSelectedClassStats] = useState<any>(null);

  const fetchStats = async (id: string) => {
    try {
      const res = await classService.getClassStats(id);
      setSelectedClassStats(res.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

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

  const handleSelectClass = (cls: Class) => {
    setSelectedClass(cls);
    fetchStats(cls._id);
  };

  const handleEditClass = (cls: Class) => {
    setEditingClass(cls);
    setShowClassModal(true);
  };

  const handleDeleteClass = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this class? All sections and mappings will be removed.')) {
      try {
        await classService.deleteClass(id);
        if (selectedClass?._id === id) setSelectedClass(null);
        fetchClasses();
      } catch (err) { alert('Failed to delete class'); }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {selectedClass ? (
        /* Detail View */
        <div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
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
            {activeTab === 'overview' && (
              <ClassOverview
                cls={selectedClass}
                stats={selectedClassStats}
                onChangeTeacher={() => setShowTeacherModal(true)}
              />
            )}
            {activeTab === 'sections' && <SectionManager classId={selectedClass._id} />}
            {activeTab === 'subjects' && <SubjectManager classId={selectedClass._id} />}
            {activeTab === 'students' && (
              <ClassStudentList
                classId={selectedClass._id}
                onAssignStudent={() => setShowStudentModal(true)}
              />
            )}
          </div>
        </div>
      ) : (
        /* List View */
        <>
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
                <ClassCard
                  key={cls._id}
                  cls={cls}
                  onSelect={() => handleSelectClass(cls)}
                  onEdit={handleEditClass}
                  onDelete={handleDeleteClass}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Global Modals - Rendered in both views */}
      {showClassModal && (
        <ClassFormModal
          editClass={editingClass}
          onClose={() => setShowClassModal(false)}
          onSuccess={() => { setShowClassModal(false); fetchClasses(); }}
        />
      )}

      {showTeacherModal && selectedClass && (
        <TeacherSelectionModal
          currentTeacherId={((selectedClass as any).classTeacher as any)?._id}
          onClose={() => setShowTeacherModal(false)}
          onSelect={async (teacherId) => {
            try {
              const res = await classService.assignClassTeacher((selectedClass as any)._id, teacherId);
              if (res.data) {
                setSelectedClass(res.data);
              }
              setShowTeacherModal(false);
              fetchClasses();
            } catch (err) {
              alert('Failed to assign teacher. Please try again.');
            }
          }}
        />
      )}

      {showStudentModal && selectedClass && (
        <StudentSelectionModal
          classId={selectedClass._id}
          onClose={() => setShowStudentModal(false)}
          onSuccess={() => {
            setShowStudentModal(false);
            fetchClasses();
            fetchStats(selectedClass._id);
          }}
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

const ClassCard: React.FC<{ cls: Class; onSelect: () => void; onEdit: (c: Class) => void; onDelete: (id: string) => void }> = ({ cls, onSelect, onEdit, onDelete }) => (
  <div
    onClick={onSelect}
    className="group bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:shadow-primary-100/40 hover:-translate-y-1 transition-all cursor-pointer overflow-hidden"
  >
    <div className="h-32 bg-gradient-to-br from-primary-600 to-primary-700 p-6 flex flex-col justify-between relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 flex gap-2 translate-y-[-100%] group-hover:translate-y-0 transition-all">
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(cls); }}
          className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-lg backdrop-blur-md"
        >
          <Edit2 className="h-4 w-4" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(cls._id); }}
          className="p-2 bg-red-500/20 hover:bg-red-500/40 text-white rounded-lg backdrop-blur-md"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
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
    </div>
  </div>
);

const ClassOverview: React.FC<{ cls: Class; stats: any; onChangeTeacher: () => void }> = ({ cls, stats, onChangeTeacher }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
    <StatCard label="Total Students" value={stats?.totalStudents || cls.totalStudents || 0} icon={<Users />} color="primary" />
    <StatCard label="Sections" value={stats?.sectionCount || cls.sectionList?.length || 0} icon={<Layout />} color="purple" />
    <StatCard label="Subject Count" value={stats?.subjectCount || cls.subjectList?.length || 0} icon={<BookOpen />} color="green" />

    <div className="md:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center text-primary-600">
          <GraduationCap className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Primary Class Teacher</p>
          <h4 className="text-xl font-black text-gray-900">
            {typeof cls.classTeacher === 'object' ? (cls.classTeacher as any).fullName : 'Not Assigned'}
          </h4>
        </div>
      </div>
      <button
        onClick={onChangeTeacher}
        className="px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl text-sm font-bold border border-gray-100 transition-all"
      >
        Change Teacher
      </button>
    </div>

    <div className="bg-primary-600 rounded-2xl p-6 text-white shadow-lg shadow-primary-100 flex items-center justify-between">
      <div>
        <p className="text-primary-100 text-xs font-bold uppercase tracking-widest mb-1">Room Number</p>
        <h4 className="text-2xl font-black">{cls.roomNumber || 'N/A'}</h4>
      </div>
      <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
        <MapPin className="h-6 w-6" />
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


// =============== Dedicated Managers (Simplified for first draft) ===============

const SectionManager: React.FC<{ classId: string }> = ({ classId }) => {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSection, setEditingSection] = useState<Section | null>(null);

  const fetchSections = async () => {
    setLoading(true);
    try {
      const res = await classService.getSections(classId);
      setSections(res.data || []);
    } catch (err) {
      console.error('Failed to fetch sections:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSections(); }, [classId]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this section?')) {
      await classService.deleteSection(id);
      fetchSections();
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
      <div className="p-6 border-b border-gray-50 flex justify-between items-center">
        <h3 className="text-lg font-bold">Manage Sections</h3>
        <button
          onClick={() => { setEditingSection(null); setShowModal(true); }}
          className="bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-700 transition-all"
        >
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
                      <button
                        onClick={() => { setEditingSection(sec); setShowModal(true); }}
                        className="p-2 hover:bg-primary-50 text-gray-400 hover:text-primary-600 rounded-lg transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(sec._id)}
                        className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showModal && (
        <SectionFormModal
          classId={classId}
          editSection={editingSection}
          onClose={() => setShowModal(false)}
          onSuccess={() => { setShowModal(false); fetchSections(); }}
        />
      )}
    </div>
  );
};

const SubjectManager: React.FC<{ classId: string }> = ({ classId }) => {
  const [subjects, setSubjects] = useState<ClassSubject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const res = await classService.getClassSubjects(classId);
      setSubjects(res.data || []);
    } catch (err) {
      console.error('Failed to fetch subjects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSubjects(); }, [classId]);

  const handleRemove = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this subject mapping?')) {
      await classService.removeSubject(id);
      fetchSubjects();
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
      <div className="p-6 border-b border-gray-50 flex justify-between items-center">
        <h3 className="text-lg font-bold">Subject Mapping</h3>
        <button
          onClick={() => setShowModal(true)}
          className="bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-700 transition-all"
        >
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
            <div key={sub._id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-center group hover:bg-white hover:shadow-md transition-all">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary-600 font-bold shadow-sm">
                  {(sub.subject as any).code || 'S'}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{(sub.subject as any).name}</p>
                  <p className="text-sm text-gray-500">{(sub.teacher as any).fullName}</p>
                </div>
              </div>
              <button
                onClick={() => handleRemove(sub._id)}
                className="p-2 opacity-0 group-hover:opacity-100 text-red-400 hover:bg-red-50 rounded-lg transition-all"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
      {showModal && (
        <SubjectMappingModal
          classId={classId}
          onClose={() => setShowModal(false)}
          onSuccess={() => { setShowModal(false); fetchSubjects(); }}
        />
      )}
    </div>
  );
};

const ClassFormModal: React.FC<{ editClass: Class | null; onClose: () => void; onSuccess: () => void }> = ({ editClass, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    className: editClass?.className || '',
    classTeacher: typeof editClass?.classTeacher === 'object' ? (editClass.classTeacher as any)?._id : editClass?.classTeacher || '',
    academicYear: editClass?.academicYear || '2025-2026',
    roomNumber: editClass?.roomNumber || '',
    capacity: editClass?.capacity || 40,
    sections: [] as string[],
    subjects: [] as any[]
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        sections: formData.sections.length > 0 ? formData.sections : ['A']
      };
      if (editClass) await classService.updateClass(editClass._id, payload);
      else await classService.createClass(payload as any);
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
              required
              value={formData.className}
              onChange={e => setFormData({ ...formData, className: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
            >
              <option value="">Select Class</option>
              {['Nursery', 'KG', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map(c => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Academic Year</label>
            <select
              required
              value={formData.academicYear}
              onChange={e => setFormData({ ...formData, academicYear: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
            >
              <option value="2024-2025">2024-2025</option>
              <option value="2025-2026">2025-2026</option>
              <option value="2026-2027">2026-2027</option>
            </select>
          </div>
          <div className="pt-6">
            <button type="submit" className="w-full py-4 bg-primary-600 text-white rounded-2xl font-black shadow-xl shadow-primary-200 hover:bg-primary-700 transition-all">
              {editClass ? 'Update Class' : 'Create Class'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ClassStudentList: React.FC<{ classId: string; onAssignStudent: () => void }> = ({ classId, onAssignStudent }) => {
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
        <div>
          <h3 className="text-lg font-bold text-gray-900">Students Enrolled</h3>
          <p className="text-sm text-gray-500">{students.length} Students Total</p>
        </div>
        <button
          onClick={onAssignStudent}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-primary-700 transition-all shadow-md shadow-primary-100"
        >
          <Plus className="h-4 w-4" /> Assign Student
        </button>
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

const SectionFormModal: React.FC<{ classId: string; editSection: Section | null; onClose: () => void; onSuccess: () => void }> = ({ classId, editSection, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: editSection?.name || '',
    roomNumber: editSection?.roomNumber || '',
    capacity: editSection?.capacity || 40
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editSection) await classService.updateSection(editSection._id, formData);
      else await classService.createSection(classId, formData);
      onSuccess();
    } catch (err) { alert('Operation failed'); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-2xl font-black text-gray-900">{editSection ? 'Edit Section' : 'New Section'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-xl transition-all"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Section Name</label>
            <input
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold placeholder:font-normal"
              placeholder="e.g. A, B, C"
            />
          </div>
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Room Number</label>
            <input
              value={formData.roomNumber}
              onChange={e => setFormData({ ...formData, roomNumber: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
              placeholder="e.g. 101"
            />
          </div>
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Capacity</label>
            <input
              type="number"
              value={formData.capacity}
              onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
              className="w-full px-4 py-3 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
            />
          </div>
          <div className="pt-6">
            <button type="submit" className="w-full py-4 bg-primary-600 text-white rounded-2xl font-black shadow-xl shadow-primary-200 hover:bg-primary-700 transition-all">
              Save Section
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const TeacherSelectionModal: React.FC<{ currentTeacherId?: string; onClose: () => void; onSelect: (id: string) => void }> = ({ currentTeacherId, onClose, onSelect }) => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    teacherService.getAllTeachers()
      .then(res => {
        setTeachers(res.data || []);
      })
      .catch(err => {
        console.error('Failed to fetch teachers:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-black text-gray-900">Assign Teacher</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-xl transition-all"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2">
          {loading ? (
            <div className="p-12 text-center text-gray-500 flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="font-bold">Loading teachers...</p>
            </div>
          ) : teachers.length === 0 ? (
            <div className="p-12 text-center text-gray-500 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-100">
              <Users className="h-10 w-10 mx-auto mb-3 text-gray-300" />
              <p className="font-bold text-gray-900">No Teachers Found</p>
              <p className="text-sm mt-1">Please add teachers in the User Management section first.</p>
            </div>
          ) : teachers.map(t => (
            <div
              key={t._id}
              onClick={() => onSelect(t._id!)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between group ${t._id === currentTeacherId ? 'bg-primary-50 border-primary-100' : 'bg-white border-gray-100 hover:border-primary-200 hover:bg-primary-50/30'}`}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center font-bold text-primary-600 shadow-sm transition-transform group-hover:scale-110">
                  {t.fullName?.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{t.fullName}</p>
                  <p className="text-xs text-gray-500">{t.teacherId}</p>
                </div>
              </div>
              {t._id === currentTeacherId ? (
                <div className="text-primary-600 text-[10px] font-black uppercase bg-primary-100/50 px-2 py-1 rounded-md">Current</div>
              ) : (
                <div className="opacity-0 group-hover:opacity-100 text-primary-600 text-[10px] font-black uppercase transition-all">Select</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const SubjectMappingModal: React.FC<{ classId: string; onClose: () => void; onSuccess: () => void }> = ({ classId, onClose, onSuccess }) => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [formData, setFormData] = useState({
    subjectId: '',
    teacherId: '',
    sectionId: ''
  });

  useEffect(() => {
    teacherService.getAllTeachers().then(res => setTeachers(res.data || []));
    subjectService.getAllSubjects().then(res => setSubjects(res.data || []));
    classService.getSections(classId).then(res => setSections(res.data || []));
  }, [classId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await classService.assignSubjectToClass({ ...formData, classId });
      onSuccess();
    } catch (err) { alert('Mapping failed'); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-2xl font-black text-gray-900">Map Subject</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-xl transition-all"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Select Subject</label>
            <select
              required
              value={formData.subjectId}
              onChange={e => setFormData({ ...formData, subjectId: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
            >
              <option value="">Select Subject</option>
              {subjects.map(s => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Select Teacher</label>
            <select
              required
              value={formData.teacherId}
              onChange={e => setFormData({ ...formData, teacherId: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
            >
              <option value="">Select Teacher</option>
              {teachers.map(t => <option key={t._id} value={t._id}>{t.fullName}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-2">Section (Optional)</label>
            <select
              value={formData.sectionId}
              onChange={e => setFormData({ ...formData, sectionId: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
            >
              <option value="">All Sections</option>
              {sections.map(sec => <option key={sec._id} value={sec._id}>{sec.name}</option>)}
            </select>
          </div>
          <div className="pt-6">
            <button type="submit" className="w-full py-4 bg-primary-600 text-white rounded-2xl font-black shadow-xl shadow-primary-200 hover:bg-primary-700 transition-all">
              Initialize Mapping
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const StudentSelectionModal: React.FC<{ classId: string; onClose: () => void; onSuccess: () => void }> = ({ classId, onClose, onSuccess }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sections, setSections] = useState<Section[]>([]);
  const [formData, setFormData] = useState({
    section: '',
    rollNumber: ''
  });

  useEffect(() => {
    setLoading(true);
    studentService.getAllStudents({ limit: 100 })
      .then(res => setStudents(res.data || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));

    classService.getSections(classId).then(res => {
      const sections = res.data || [];
      setSections(sections);
      if (sections.length > 0) {
        setFormData(prev => ({ ...prev, section: sections[0].name }));
      }
    });
  }, [classId]);

  const filteredStudents = students.filter(s =>
    (s.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
    (s.studentId || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleAssign = async (studentId: string) => {
    if (!formData.section) return alert('Please select a section');
    const roll = parseInt(formData.rollNumber);
    if (isNaN(roll)) return alert('Please enter a valid roll number');

    try {
      await studentService.transferStudent(studentId, {
        newClassId: classId,
        newSection: formData.section,
        newRollNumber: roll
      });
      onSuccess();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to assign student');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div>
            <h2 className="text-xl font-black text-gray-900">Assign Student to Class</h2>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Select a student and specify details</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-xl transition-all"><X className="h-5 w-5" /></button>
        </div>

        <div className="p-6 border-b border-gray-100 bg-white grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Target Section</label>
            <select
              value={formData.section}
              onChange={e => setFormData({ ...formData, section: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
            >
              <option value="">Select Section</option>
              {sections.map(sec => <option key={sec._id} value={sec.name}>Section {sec.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Roll Number</label>
            <input
              type="number"
              value={formData.rollNumber}
              onChange={e => setFormData({ ...formData, rollNumber: e.target.value })}
              placeholder="Enter roll number"
              className="w-full px-4 py-2.5 rounded-xl border-gray-100 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold"
            />
          </div>
        </div>

        <div className="p-6 bg-gray-50/30 flex-1 overflow-y-auto">
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search students by name or ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border-gray-100 bg-white focus:ring-2 focus:ring-primary-500 outline-none shadow-sm font-medium"
            />
          </div>

          <div className="space-y-2">
            {loading ? (
              <div className="py-10 text-center text-gray-500 font-bold">Loading students...</div>
            ) : filteredStudents.length === 0 ? (
              <div className="py-10 text-center text-gray-500 bg-white rounded-2xl border-2 border-dashed border-gray-100">No students found.</div>
            ) : (
              filteredStudents.map(s => (
                <div key={s._id} className="p-4 bg-white rounded-2xl border border-gray-100 flex items-center justify-between group hover:border-primary-200 transition-all shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center font-bold">
                      {(s.fullName || 'S').charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{s.fullName || 'Unknown Student'}</p>
                      <p className="text-xs text-gray-500">{s.studentId} • {s.className || 'No Class'}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleAssign(s._id!)}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition-all shadow-lg shadow-primary-100 opacity-0 group-hover:opacity-100"
                  >
                    Assign
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClassesPage;
