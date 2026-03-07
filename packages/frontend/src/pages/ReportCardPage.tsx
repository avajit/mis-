import React, { useState, useEffect } from 'react';
import {
    FileText,
    Download,
    Plus,
    Search,
    Filter,
    User as UserIcon,
    AlertCircle,
    TrendingUp,
    List
} from 'lucide-react';
import reportCardService, { ReportCard, ExamTerm } from '../services/reportCard.service';
import { classService } from '../services/class.service';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/user.types';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ReportCardPage: React.FC = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [reports, setReports] = useState<ReportCard[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [selectedClass, setSelectedClass] = useState<string>('');
    const [activeTab, setActiveTab] = useState<'list' | 'generate'>('list');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchClasses();
        if (user?.role === UserRole.STUDENT) {
            fetchStudentReports(user.id);
        } else {
            setLoading(false);
        }
    }, []);

    const fetchClasses = async () => {
        try {
            const res = await classService.getAllClasses();
            setClasses(res.data || []);
        } catch (error) {
            console.error('Error fetching classes:', error);
        }
    };

    const fetchStudentReports = async (studentId: string) => {
        try {
            setLoading(true);
            const res = await reportCardService.getStudentReports(studentId);
            setReports(res.data || []);
        } catch (error) {
            console.error('Error fetching reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async (reportId: string) => {
        try {
            const blob = await reportCardService.downloadPDF(reportId);
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `ReportCard_${reportId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Download failed:', error);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Academic Reports</h1>
                    <p className="text-gray-500 mt-1">Generate and view student marksheets and progress reports</p>
                </div>
                {user?.role !== UserRole.STUDENT && (
                    <button
                        onClick={() => setActiveTab(activeTab === 'list' ? 'generate' : 'list')}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 rounded-xl text-white hover:bg-indigo-700 transition-all font-medium shadow-md shadow-indigo-100"
                    >
                        {activeTab === 'list' ? (
                            <><Plus size={18} /> Generate New Report</>
                        ) : (
                            <><List size={18} /> View All Reports</>
                        )}
                    </button>
                )}
            </div>

            {activeTab === 'list' ? (
                <div className="space-y-6">
                    {/* Controls */}
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                        <div className="relative flex-1 max-w-md w-full">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search by student name or ID..."
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <Filter size={18} className="text-gray-400" />
                            <select
                                className="border border-gray-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 flex-1 md:flex-none"
                                value={selectedClass}
                                onChange={(e) => setSelectedClass(e.target.value)}
                            >
                                <option value="">All Classes</option>
                                {classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Reports Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {reports.length > 0 ? (
                            reports.map((report) => (
                                <ReportCardItem
                                    key={report._id}
                                    report={report}
                                    onDownload={() => handleDownload(report._id)}
                                />
                            ))
                        ) : (
                            <div className="col-span-full py-20 text-center space-y-4">
                                <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
                                    <FileText size={32} className="text-slate-300" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900">No reports found</h3>
                                    <p className="text-gray-500">Try adjusting your filters or search query.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="max-w-4xl mx-auto bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                    <div className="text-center mb-10">
                        <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-indigo-600">
                            <TrendingUp size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">Generate Academic Progress Report</h2>
                        <p className="text-gray-500">Marksheets are generated based on results recorded in the system.</p>
                    </div>

                    <form className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Select Class</label>
                                <select className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500">
                                    <option value="">Select a class...</option>
                                    {classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Academic Year</label>
                                <select className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500">
                                    <option value="2023-2024">2023-2024</option>
                                    <option value="2024-2025">2024-2025</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Exam Name</label>
                                <input type="text" placeholder="e.g. Annual Exams, Part 1" className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Term</label>
                                <select className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500">
                                    <option value={ExamTerm.FIRST_TERM}>First Term</option>
                                    <option value={ExamTerm.SECOND_TERM}>Second Term</option>
                                    <option value={ExamTerm.FINAL}>Final</option>
                                </select>
                            </div>
                        </div>

                        <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3 text-amber-800 text-sm">
                            <AlertCircle className="shrink-0" size={18} />
                            <p>Generating a report card will overwrite any existing report for the same exam name and academic year for the selected students.</p>
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <button
                                type="button"
                                onClick={() => setActiveTab('list')}
                                className="px-6 py-3 bg-white border border-gray-200 rounded-xl text-gray-700 font-semibold hover:bg-gray-50 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-8 py-3 bg-indigo-600 rounded-xl text-white font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                            >
                                Generate Reports
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

// Sub-component
const ReportCardItem: React.FC<{ report: ReportCard, onDownload: () => void }> = ({ report, onDownload }) => {
    return (
        <div className="bg-white border border-gray-100 rounded-2xl p-5 hover:border-indigo-200 transition-all hover:shadow-lg hover:shadow-indigo-50/50 group">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-xl ${report.status === 'published' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                    <FileText size={20} />
                </div>
                <div className="flex gap-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${report.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                        {report.status}
                    </span>
                </div>
            </div>

            <h3 className="font-bold text-gray-900 text-lg line-clamp-1">{report.examName}</h3>
            <p className="text-gray-500 text-sm mt-1">{report.academicYear} • {report.term.replace('-', ' ')}</p>

            <div className="mt-6 flex items-center justify-between">
                <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Percentage</p>
                    <p className="text-xl font-black text-indigo-600">{report.percentage.toFixed(1)}%</p>
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Grade</p>
                    <p className="text-xl font-black text-emerald-600">{report.overallGrade}</p>
                </div>
            </div>

            <div className="mt-6 pt-5 border-t border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {report.student?.profilePicture ? (
                        <img src={report.student.profilePicture} className="w-6 h-6 rounded-full" />
                    ) : (
                        <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                            <UserIcon size={12} />
                        </div>
                    )}
                    <span className="text-xs font-medium text-gray-600 truncate max-w-[100px]">
                        {report.student?.fullName || 'Student'}
                    </span>
                </div>

                <button
                    onClick={onDownload}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors group-hover:bg-indigo-600 group-hover:text-white"
                    title="Download PDF"
                >
                    <Download size={18} />
                </button>
            </div>
        </div>
    );
};

export default ReportCardPage;
