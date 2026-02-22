import React, { useEffect, useState } from 'react';
import { FileDown, Search, Folder, Clock, User, AlertCircle, Download, FileJson, FileText, FileImage } from 'lucide-react';
import academicService from '../services/academic.service';
import { useAuth } from '../context/AuthContext';
import { Material, Student } from '../types/user.types';

const DownloadsPage: React.FC = () => {
    const { user } = useAuth();
    const student = user as Student;
    const [materials, setMaterials] = useState<Material[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchMaterials = async () => {
            if (!student || !student.class) return;

            try {
                setLoading(true);
                const res = await academicService.getMaterials(student.class as string);
                setMaterials(res.data || []);
            } catch (err: any) {
                setError(err?.message || 'Failed to fetch study materials');
            } finally {
                setLoading(false);
            }
        };

        fetchMaterials();
    }, [user]);

    const filteredMaterials = materials.filter(m =>
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.subject.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getFileIcon = (url: string) => {
        if (url.endsWith('.pdf')) return <FileText className="h-8 w-8 text-red-500" />;
        if (url.endsWith('.jpg') || url.endsWith('.png')) return <FileImage className="h-8 w-8 text-blue-500" />;
        if (url.endsWith('.zip') || url.endsWith('.rar')) return <FileJson className="h-8 w-8 text-orange-500" />;
        return <FileDown className="h-8 w-8 text-primary-500" />;
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Study Materials</h1>
                    <p className="text-gray-500 mt-1">Download notes, e-books, and reference materials</p>
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by topic or subject..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50"
                    />
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    {error}
                </div>
            )}

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white rounded-xl h-40 animate-pulse shadow-sm border border-gray-100"></div>
                    ))}
                </div>
            ) : filteredMaterials.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="h-20 w-20 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Folder className="h-10 w-10" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800">No materials available</h3>
                    <p className="text-gray-500 mt-2">Check back later or contact your teacher for study resources.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredMaterials.map((material) => (
                        <div
                            key={material._id}
                            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow group relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-24 h-24 bg-primary-50 rounded-bl-full -mr-10 -mt-10 group-hover:bg-primary-100 transition-colors"></div>

                            <div className="flex items-start gap-4 mb-4">
                                <div className="p-3 bg-gray-50 rounded-xl group-hover:scale-110 transition-transform">
                                    {getFileIcon(material.fileUrl)}
                                </div>
                                <div>
                                    <span className="px-2 py-0.5 bg-primary-50 text-primary-700 rounded text-[10px] font-bold uppercase tracking-wider mb-1 block w-fit">
                                        {material.subject}
                                    </span>
                                    <h3 className="font-bold text-gray-800 line-clamp-1">{material.title}</h3>
                                </div>
                            </div>

                            <p className="text-gray-500 text-xs line-clamp-2 mb-6 h-8">
                                {material.description || 'No description provided.'}
                            </p>

                            <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                                        <Clock className="h-3 w-3" />
                                        {new Date(material.uploadDate).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                                        <User className="h-3 w-3" />
                                        {(material.teacher as any)?.fullName || 'Teacher'}
                                    </div>
                                </div>

                                <a
                                    href={material.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-primary-600 text-white p-2.5 rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
                                >
                                    <Download className="h-4 w-4" />
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DownloadsPage;
