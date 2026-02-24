import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, ChevronLeft, ChevronRight, X, UserPlus, Filter } from 'lucide-react';
import { studentService } from '../services/student.service';
import { classService } from '../services/class.service';
import { Student, UserRole } from '../types/user.types';
import { useAuth } from '../context/AuthContext';

const StudentsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [classes, setClasses] = useState<Array<{ _id: string; className: string; sections: string[] }>>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const limit = 15;

  // Fetch classes for dropdown
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await classService.getClassesForDropdown();
        setClasses(res.data || []);
      } catch { /* ignore */ }
    };
    fetchClasses();
  }, []);

  // Fetch students
  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      setError('');
      try {
        let res;
        if (searchQuery.trim()) {
          res = await studentService.searchStudents(searchQuery, {
            class: selectedClass || undefined,
            section: selectedSection || undefined,
          });
        } else {
          res = await studentService.getAllStudents({
            class: selectedClass || undefined,
            section: selectedSection || undefined,
            page: currentPage,
            limit,
          });
        }
        setStudents(res.data || []);
      } catch (err: any) {
        setError(typeof err === 'string' ? err : 'Failed to fetch students');
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [searchQuery, selectedClass, selectedSection, currentPage]);

  // Get sections for selected class
  const availableSections = useMemo(() => {
    if (!selectedClass) return [];
    const cls = classes.find(c => c._id === selectedClass);
    return cls?.sections || [];
  }, [selectedClass, classes]);

  // Reset section when class changes
  useEffect(() => {
    setSelectedSection('');
  }, [selectedClass]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Students</h1>
          <p className="text-gray-500 mt-1">Manage and view all student records</p>
        </div>
        {user?.role === UserRole.PRINCIPAL && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-lg hover:bg-primary-700 transition-all shadow-md hover:shadow-lg"
          >
            <Plus className="h-5 w-5" />
            Add Student
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search students by name, ID, or email..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="h-4 w-4 text-gray-400 hover:text-gray-600" />
              </button>
            )}
          </div>

          {/* Class Filter */}
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-gray-400 hidden md:block" />
            <select
              value={selectedClass}
              onChange={(e) => { setSelectedClass(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50 min-w-[140px]"
            >
              <option value="">All Classes</option>
              {classes.map(cls => (
                <option key={cls._id} value={cls._id}>{cls.className}</option>
              ))}
            </select>

            {/* Section Filter */}
            <select
              value={selectedSection}
              onChange={(e) => { setSelectedSection(e.target.value); setCurrentPage(1); }}
              disabled={!selectedClass}
              className="px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50 min-w-[120px] disabled:opacity-50"
            >
              <option value="">All Sections</option>
              {availableSections.map(sec => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <UserPlus className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">No students found</p>
            <p className="text-sm mt-1">Try adjusting your filters or add a new student</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student ID</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Class</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Roll No</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Gender</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Parent</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {students.map((student) => (
                    <tr
                      key={student._id || student.id}
                      onClick={() => navigate(`/students/${student._id || student.id}`)}
                      className="hover:bg-primary-50/50 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold text-sm">
                            {student.fullName?.charAt(0) || '?'}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{student.fullName}</p>
                            <p className="text-xs text-gray-500">{student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-gray-100 text-gray-700 px-2.5 py-1 rounded-md text-sm font-mono">
                          {student.studentId}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-gray-700">{student.className || 'N/A'}</span>
                        <span className="text-gray-400 ml-1">- {student.section}</span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{student.rollNumber}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${student.gender === 'male' ? 'bg-blue-50 text-blue-700' :
                          student.gender === 'female' ? 'bg-pink-50 text-pink-700' :
                            'bg-gray-50 text-gray-700'
                          }`}>
                          {student.gender}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">{student.parentName}</td>
                      <td className="px-6 py-4 text-gray-600 text-sm">{student.parentPhone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50">
              <p className="text-sm text-gray-500">
                Showing <span className="font-medium">{students.length}</span> students
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-200 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-3 py-1 text-sm font-medium text-gray-700">
                  Page {currentPage}
                </span>
                <button
                  onClick={() => setCurrentPage(p => p + 1)}
                  disabled={students.length < limit}
                  className="p-2 rounded-lg border border-gray-200 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <AddStudentModal
          classes={classes}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            setCurrentPage(1);
            setSearchQuery('');
          }}
        />
      )}
    </div>
  );
};

// ===================== Add Student Modal =====================

interface AddStudentModalProps {
  classes: Array<{ _id: string; className: string; sections: string[] }>;
  onClose: () => void;
  onSuccess: () => void;
}

const AddStudentModal: React.FC<AddStudentModalProps> = ({ classes, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    dateOfBirth: '',
    gender: 'male',
    address: '',
    city: '',
    pincode: '',
    state: '',
    parentName: '',
    parentEmail: '',
    parentPhone: '',
    emergencyContact: '',
    class: '',
    section: '',
    rollNumber: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const availableSections = useMemo(() => {
    if (!formData.class) return [];
    const cls = classes.find(c => c._id === formData.class);
    return cls?.sections || [];
  }, [formData.class, classes]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'class') {
      setFormData(prev => ({ ...prev, section: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await studentService.createStudent({
        ...formData,
        rollNumber: parseInt(formData.rollNumber),
      } as any);
      onSuccess();
    } catch (err: any) {
      setError(typeof err === 'string' ? err : err?.message || 'Failed to create student');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">Add New Student</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Account Info */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Account Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input name="email" type="email" required value={formData.email} onChange={handleChange}
                  className="input-field" placeholder="student@school.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                <input name="password" type="password" required minLength={8} value={formData.password} onChange={handleChange}
                  className="input-field" placeholder="Min 8 characters" />
              </div>
            </div>
          </div>

          {/* Personal Info */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <input name="fullName" required minLength={3} value={formData.fullName} onChange={handleChange}
                  className="input-field" placeholder="Student full name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                <input name="dateOfBirth" type="date" required value={formData.dateOfBirth} onChange={handleChange}
                  className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                <select name="gender" required value={formData.gender} onChange={handleChange} className="input-field">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                <input name="address" required minLength={5} value={formData.address} onChange={handleChange}
                  className="input-field" placeholder="Full address" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                <input name="city" required minLength={2} value={formData.city} onChange={handleChange}
                  className="input-field" placeholder="City" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                <input name="state" required minLength={2} value={formData.state} onChange={handleChange}
                  className="input-field" placeholder="State" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pincode *</label>
                <input name="pincode" required pattern="[0-9]{6}" value={formData.pincode} onChange={handleChange}
                  className="input-field" placeholder="6-digit Pincode" />
              </div>
            </div>
          </div>

          {/* Parent Info */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Parent/Guardian</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Parent Name *</label>
                <input name="parentName" required value={formData.parentName} onChange={handleChange}
                  className="input-field" placeholder="Parent full name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Parent Phone *</label>
                <input name="parentPhone" required pattern="[0-9]{10}" value={formData.parentPhone} onChange={handleChange}
                  className="input-field" placeholder="10-digit Phone" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Parent Email *</label>
                <input name="parentEmail" type="email" required value={formData.parentEmail} onChange={handleChange}
                  className="input-field" placeholder="parent@email.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact *</label>
                <input name="emergencyContact" required pattern="[0-9]{10}" value={formData.emergencyContact} onChange={handleChange}
                  className="input-field" placeholder="10-digit Phone" />
              </div>
            </div>
          </div>

          {/* Academic Info */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Academic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Class *</label>
                <select name="class" required value={formData.class} onChange={handleChange} className="input-field">
                  <option value="">Select Class</option>
                  {classes.map(cls => (
                    <option key={cls._id} value={cls._id}>{cls.className}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Section *</label>
                <select name="section" required value={formData.section} onChange={handleChange}
                  disabled={!formData.class} className="input-field disabled:opacity-50">
                  <option value="">Select Section</option>
                  {availableSections.map(sec => (
                    <option key={sec} value={sec}>{sec}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number *</label>
                <input name="rollNumber" type="number" required value={formData.rollNumber} onChange={handleChange}
                  className="input-field" placeholder="Roll No." />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose}
              className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={submitting}
              className="px-5 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center gap-2">
              {submitting ? (
                <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> Creating...</>
              ) : (
                <><UserPlus className="h-4 w-4" /> Create Student</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentsPage;