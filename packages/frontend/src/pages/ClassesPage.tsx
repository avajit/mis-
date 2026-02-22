import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, Users, X, Edit2, Trash2 } from 'lucide-react';
import { classService } from '../services/class.service';
import { teacherService } from '../services/teacher.service';
import { Class, Teacher } from '../types/user.types';

const ClassesPage: React.FC = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchClasses = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await classService.getAllClasses();
      setClasses(res.data || []);
    } catch (err: any) {
      setError(typeof err === 'string' ? err : 'Failed to fetch classes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchClasses(); }, []);

  const handleDelete = async (id: string) => {
    try {
      await classService.deleteClass(id);
      setClasses(prev => prev.filter(c => c._id !== id));
      setDeleteConfirm(null);
    } catch (err: any) {
      setError(typeof err === 'string' ? err : 'Failed to delete class');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Classes</h1>
          <p className="text-gray-500 mt-1">Manage school classes and sections</p>
        </div>
        <button
          onClick={() => { setEditingClass(null); setShowAddModal(true); }}
          className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-lg hover:bg-primary-700 transition-all shadow-md hover:shadow-lg"
        >
          <Plus className="h-5 w-5" />
          Add Class
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
        </div>
      ) : classes.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-16 text-center">
          <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium text-gray-500">No classes found</p>
          <p className="text-sm text-gray-400 mt-1">Create your first class to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((cls) => (
            <div key={cls._id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow overflow-hidden group">
              {/* Card Header */}
              <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-white">Class {cls.className}</h3>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => { setEditingClass(cls); setShowAddModal(true); }}
                      className="p-1.5 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                    >
                      <Edit2 className="h-4 w-4 text-white" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(cls._id)}
                      className="p-1.5 bg-white/20 rounded-lg hover:bg-red-500/80 transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-white" />
                    </button>
                  </div>
                </div>
                <p className="text-primary-100 text-sm mt-1">{cls.academicYear}</p>
              </div>

              {/* Card Body */}
              <div className="p-6 space-y-4">
                {/* Sections */}
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Sections</p>
                  <div className="flex flex-wrap gap-2">
                    {cls.sections?.map(sec => (
                      <span key={sec} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium">
                        {sec}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Info */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Users className="h-4 w-4" />
                    <span className="text-sm">{cls.capacity ? `Capacity: ${cls.capacity}` : 'No limit set'}</span>
                  </div>
                  {cls.roomNumber && (
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      Room {cls.roomNumber}
                    </span>
                  )}
                </div>

                {/* Subjects */}
                {cls.subjects && Array.isArray(cls.subjects) && cls.subjects.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Subjects</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(cls.subjects as string[]).slice(0, 5).map((sub, i) => (
                        <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                          {typeof sub === 'string' ? sub : (sub as any).name}
                        </span>
                      ))}
                      {cls.subjects.length > 5 && (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs">
                          +{cls.subjects.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Delete Confirmation */}
              {deleteConfirm === cls._id && (
                <div className="px-6 py-3 bg-red-50 border-t border-red-100 flex items-center justify-between">
                  <span className="text-sm text-red-700">Delete this class?</span>
                  <div className="flex gap-2">
                    <button onClick={() => setDeleteConfirm(null)} className="text-xs px-3 py-1 bg-white border border-gray-200 rounded hover:bg-gray-50">
                      Cancel
                    </button>
                    <button onClick={() => handleDelete(cls._id)} className="text-xs px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700">
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showAddModal && (
        <ClassFormModal
          editClass={editingClass}
          onClose={() => { setShowAddModal(false); setEditingClass(null); }}
          onSuccess={() => { setShowAddModal(false); setEditingClass(null); fetchClasses(); }}
        />
      )}
    </div>
  );
};

// =============== Class Form Modal ===============

interface ClassFormModalProps {
  editClass: Class | null;
  onClose: () => void;
  onSuccess: () => void;
}

const ClassFormModal: React.FC<ClassFormModalProps> = ({ editClass, onClose, onSuccess }) => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [formData, setFormData] = useState({
    className: editClass?.className || '',
    sections: editClass?.sections?.join(', ') || 'A',
    academicYear: editClass?.academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
    capacity: editClass?.capacity?.toString() || '40',
    roomNumber: editClass?.roomNumber || '',
    classTeacher: (editClass?.classTeacher as any)?._id || (editClass?.classTeacher as string) || '',
    subjects: editClass?.subjects && Array.isArray(editClass.subjects)
      ? editClass.subjects.map(s => ({
        name: typeof s === 'string' ? s : (s as any).name,
        teacher: typeof s === 'string' ? '' : (s as any).teacher?._id || (s as any).teacher || ''
      }))
      : [{ name: '', teacher: '' }]
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const res = await teacherService.getAllTeachers();
        setTeachers(res.data || []);
      } catch (err) {
        console.error('Failed to fetch teachers', err);
      }
    };
    fetchTeachers();
  }, []);

  const addSubject = () => {
    setFormData(prev => ({
      ...prev,
      subjects: [...prev.subjects, { name: '', teacher: '' }]
    }));
  };

  const removeSubject = (index: number) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.filter((_, i) => i !== index)
    }));
  };

  const updateSubject = (index: number, field: 'name' | 'teacher', value: string) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.map((s, i) => i === index ? { ...s, [field]: value } : s)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      if (!formData.classTeacher) {
        throw new Error('Class teacher is required');
      }
      if (formData.subjects.some(s => !s.name || !s.teacher)) {
        throw new Error('All subjects must have a name and a teacher');
      }

      const data = {
        className: formData.className,
        sections: formData.sections.split(',').map(s => s.trim()).filter(Boolean),
        academicYear: formData.academicYear,
        capacity: parseInt(formData.capacity) || 40,
        roomNumber: formData.roomNumber || undefined,
        classTeacher: formData.classTeacher,
        subjects: formData.subjects,
      };

      if (editClass) {
        await classService.updateClass(editClass._id, data as any);
      } else {
        await classService.createClass(data as any);
      }
      onSuccess();
    } catch (err: any) {
      setError(typeof err === 'string' ? err : err?.response?.data?.message || err?.message || 'Failed to save class');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">{editClass ? 'Edit Class' : 'Add New Class'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class Name *</label>
            <input
              required
              value={formData.className}
              onChange={(e) => setFormData(prev => ({ ...prev, className: e.target.value }))}
              className="input-field"
              placeholder="e.g., 10, Nursery, KG"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sections (comma separated) *</label>
            <input
              required
              value={formData.sections}
              onChange={(e) => setFormData(prev => ({ ...prev, sections: e.target.value }))}
              className="input-field"
              placeholder="A, B, C"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Academic Year *</label>
              <input
                required
                value={formData.academicYear}
                onChange={(e) => setFormData(prev => ({ ...prev, academicYear: e.target.value }))}
                className="input-field"
                placeholder="2025-2026"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Capacity</label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData(prev => ({ ...prev, capacity: e.target.value }))}
                className="input-field"
                placeholder="40"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Room Number</label>
            <input
              value={formData.roomNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, roomNumber: e.target.value }))}
              className="input-field"
              placeholder="e.g., 101"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Class Teacher *</label>
            <select
              required
              value={formData.classTeacher}
              onChange={(e) => setFormData(prev => ({ ...prev, classTeacher: e.target.value }))}
              className="input-field"
            >
              <option value="">Select Teacher</option>
              {teachers.map(t => (
                <option key={t._id} value={t._id}>{t.fullName} ({t.teacherId})</option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-gray-700">Subjects & Teachers *</label>
              <button
                type="button"
                onClick={addSubject}
                className="text-xs text-primary-600 hover:text-primary-700 font-bold flex items-center gap-1"
              >
                <Plus className="h-3 w-3" /> Add Subject
              </button>
            </div>
            {formData.subjects.map((sub, index) => (
              <div key={index} className="flex gap-2 items-start bg-gray-50 p-3 rounded-lg border border-gray-100 relative group">
                <div className="grid grid-cols-2 gap-2 flex-grow">
                  <input
                    required
                    placeholder="Subject Name"
                    value={sub.name}
                    onChange={(e) => updateSubject(index, 'name', e.target.value)}
                    className="text-sm px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-primary-500 outline-none"
                  />
                  <select
                    required
                    value={sub.teacher}
                    onChange={(e) => updateSubject(index, 'teacher', e.target.value)}
                    className="text-sm px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-primary-500 outline-none"
                  >
                    <option value="">Assigned Teacher</option>
                    {teachers.map(t => (
                      <option key={t._id} value={t._id}>{t.fullName}</option>
                    ))}
                  </select>
                </div>
                {formData.subjects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSubject(index)}
                    className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose}
              className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={submitting}
              className="px-5 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50">
              {submitting ? 'Saving...' : editClass ? 'Update Class' : 'Create Class'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClassesPage;