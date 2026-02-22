import React, { useEffect, useState } from 'react';
import {
    BookOpen,
    Plus,
    Trash2,
    Link as LinkIcon,
    FileText,
    ExternalLink
} from 'lucide-react';
import academicService from '../services/academic.service';
import { classService } from '../services/class.service';
import { Material } from '../types/user.types';
import { format } from 'date-fns';

const ManageMaterials: React.FC = () => {
    const [materials, setMaterials] = useState<Material[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        fileUrl: '',
        class: '',
        subject: ''
    });

    useEffect(() => {
        fetchMaterials();
        fetchClasses();
    }, []);

    const fetchMaterials = async () => {
        try {
            setLoading(true);
            const response = await academicService.getTeacherMaterials();
            if (response.success && response.data) {
                setMaterials(response.data);
            }
        } catch (error) {
            console.error('Error fetching materials:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchClasses = async () => {
        try {
            const res = await classService.getClassesForDropdown();
            setClasses(res.data || []);
        } catch (error) {
            console.error('Error fetching classes:', error);
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await academicService.uploadMaterial(formData);
            if (response.success) {
                setShowModal(false);
                fetchMaterials();
                setFormData({
                    title: '',
                    description: '',
                    fileUrl: '',
                    class: '',
                    subject: ''
                });
            }
        } catch (error) {
            console.error('Error uploading material:', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this material?')) return;
        try {
            const response = await academicService.deleteMaterial(id);
            if (response.success) {
                fetchMaterials();
            }
        } catch (error) {
            console.error('Error deleting material:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Study Materials Management</h1>
                    <p className="text-gray-500">Upload and manage learning resources for your classes.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
                >
                    <Plus className="h-5 w-5" />
                    Upload Material
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {materials.map((material) => (
                    <div key={material._id} className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col">
                        <div className="flex items-start justify-between mb-3">
                            <div className="p-2 bg-primary-50 rounded-lg">
                                <FileText className="h-6 w-6 text-primary-600" />
                            </div>
                            <div className="flex gap-2">
                                <a
                                    href={material.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                                >
                                    <ExternalLink className="h-5 w-5" />
                                </a>
                                <button
                                    onClick={() => handleDelete(material._id)}
                                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                >
                                    <Trash2 className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                        <h3 className="font-bold text-gray-900 mb-1">{material.title}</h3>
                        <p className="text-sm text-gray-500 line-clamp-2 mb-4 grow">{material.description}</p>

                        <div className="pt-4 border-t border-gray-50 flex flex-wrap gap-2 mt-auto">
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-[10px] font-bold rounded uppercase tracking-wider">
                                {material.className}
                            </span>
                            <span className="px-2 py-1 bg-primary-50 text-primary-600 text-[10px] font-bold rounded uppercase tracking-wider">
                                {material.subject}
                            </span>
                            <span className="px-2 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded uppercase tracking-wider ml-auto">
                                {format(new Date(material.uploadDate || material.createdAt), 'MMM dd, yyyy')}
                            </span>
                        </div>
                    </div>
                ))}
                {materials.length === 0 && (
                    <div className="col-span-full bg-white rounded-xl border-2 border-dashed border-gray-100 py-16 text-center">
                        <BookOpen className="h-16 w-16 text-gray-200 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-400">No materials uploaded yet</h3>
                        <p className="text-sm text-gray-300 mt-1">Start by clicking the "Upload Material" button</p>
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-slide-up">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">Upload New Material</h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors font-bold text-2xl rotate-45 text-gray-400">
                                +
                            </button>
                        </div>
                        <form onSubmit={handleUpload} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                    placeholder="e.g., Mathematics - Algebra Chapter 1"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                                <textarea
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                                    rows={3}
                                    placeholder="Provide more context about this material..."
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                                    <select
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none"
                                        value={formData.class}
                                        onChange={e => setFormData({ ...formData, class: e.target.value })}
                                    >
                                        <option value="">Select Class</option>
                                        {classes.map(cls => (
                                            <option key={cls._id} value={cls._id}>{cls.className}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                        placeholder="e.g., Mathematics"
                                        value={formData.subject}
                                        onChange={e => setFormData({ ...formData, subject: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Material URL (PDF/Link)</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                                        <LinkIcon className="h-4 w-4" />
                                    </div>
                                    <input
                                        type="url"
                                        required
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                        placeholder="https://example.com/file.pdf"
                                        value={formData.fileUrl}
                                        onChange={e => setFormData({ ...formData, fileUrl: e.target.value })}
                                    />
                                </div>
                                <p className="text-[10px] text-gray-400 mt-1">Provide a direct link to the study material (Google Drive, Dropbox, etc.)</p>
                            </div>
                            <button
                                type="submit"
                                className="w-full py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 mt-2"
                            >
                                Upload Material
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageMaterials;
