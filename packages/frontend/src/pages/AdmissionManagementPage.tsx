import React, { useState, useEffect } from 'react';
import {
    Users,
    Search,
    CheckCircle,
    XCircle,
    Clock,
    MoreVertical,
    UserPlus,
    Mail,
    Phone
} from 'lucide-react';
import admissionService, { Admission, AdmissionStatus } from '../services/admission.service';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { format } from 'date-fns';

const AdmissionManagementPage: React.FC = () => {
    const [applications, setApplications] = useState<Admission[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchApplications();
    }, [filter]);

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const params: any = {};
            if (filter !== 'all') params.status = filter;
            const res = await admissionService.getApplications(params);
            setApplications(res.data || []);
        } catch (error) {
            console.error('Error fetching admissions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id: string, status: AdmissionStatus) => {
        try {
            await admissionService.updateStatus(id, status);
            fetchApplications();
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const filteredApplications = applications.filter(app =>
        app.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.applicationId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <LoadingSpinner />;

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Admission Management</h1>
                    <p className="text-gray-500 mt-1">Review student applications and manage admission workflow</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 rounded-xl text-white hover:bg-indigo-700 transition-all font-medium shadow-md">
                        <UserPlus size={18} />
                        New Application
                    </button>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard
                    label="Total Applications"
                    value={applications.length}
                    icon={<Users className="text-blue-600" />}
                    color="blue"
                />
                <StatCard
                    label="Pending Review"
                    value={applications.filter(a => a.status === AdmissionStatus.PENDING).length}
                    icon={<Clock className="text-amber-600" />}
                    color="amber"
                />
                <StatCard
                    label="Shortlisted"
                    value={applications.filter(a => a.status === AdmissionStatus.SHORTLISTED).length}
                    icon={<CheckCircle className="text-emerald-600" />}
                    color="emerald"
                />
                <StatCard
                    label="Rejected"
                    value={applications.filter(a => a.status === AdmissionStatus.REJECTED).length}
                    icon={<XCircle className="text-rose-600" />}
                    color="rose"
                />
            </div>

            {/* Filters & Search */}
            <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="flex p-1 bg-slate-100 rounded-2xl w-fit">
                    {['all', 'pending', 'shortlisted', 'admitted', 'rejected'].map((s) => (
                        <button
                            key={s}
                            onClick={() => setFilter(s)}
                            className={`px-4 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${filter === s ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'
                                }`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name or ID"
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Applications List */}
            <div className="grid grid-cols-1 gap-4">
                {filteredApplications.length > 0 ? (
                    filteredApplications.map((app) => (
                        <ApplicationCard
                            key={app._id}
                            app={app}
                            onUpdateStatus={handleStatusUpdate}
                        />
                    ))
                ) : (
                    <div className="bg-white rounded-3xl p-20 text-center border border-dashed border-gray-200">
                        <Users className="mx-auto text-gray-300 mb-4" size={48} />
                        <h3 className="text-lg font-medium text-gray-900">No Applications Found</h3>
                        <p className="text-gray-500">There are no student applications matching your filters.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

// Sub-components
const StatCard: React.FC<{ label: string, value: number, icon: React.ReactNode, color: string }> = ({ label, value, icon, color }) => (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
        <div>
            <p className="text-sm font-bold text-gray-500 mb-1">{label}</p>
            <p className="text-3xl font-black text-gray-900">{value}</p>
        </div>
        <div className={`p-4 rounded-2xl bg-${color}-50`}>
            {icon}
        </div>
    </div>
);

const ApplicationCard: React.FC<{ app: Admission, onUpdateStatus: (id: string, s: AdmissionStatus) => void }> = ({ app, onUpdateStatus }) => (
    <div className="group bg-white p-5 rounded-3xl border border-gray-100 hover:border-indigo-200 transition-all hover:shadow-lg hover:shadow-indigo-50/50 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex gap-5 items-center">
            <div className="bg-slate-50 p-4 rounded-full text-indigo-600 font-bold w-14 h-14 flex items-center justify-center border border-slate-100">
                {app.fullName.charAt(0)}
            </div>
            <div>
                <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900 text-lg">{app.fullName}</h3>
                    <StatusBadge status={app.status} />
                </div>
                <div className="flex items-center gap-4 mt-1">
                    <span className="text-gray-500 text-xs flex items-center gap-1"><Clock size={14} /> {format(new Date(app.createdAt), 'MMM dd, yyyy')}</span>
                    <span className="text-gray-500 text-xs font-bold">Grade: {app.gradeApplied}</span>
                </div>
            </div>
        </div>

        <div className="flex items-center gap-8 px-4 md:border-x border-gray-100">
            <div className="space-y-1">
                <p className="text-xs text-gray-500 flex items-center gap-2"><Mail size={14} className="text-indigo-400" /> {app.email}</p>
                <p className="text-xs text-gray-500 flex items-center gap-2"><Phone size={14} className="text-indigo-400" /> {app.phone}</p>
            </div>
            <div className="hidden lg:block">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Parent</p>
                <p className="text-sm font-bold text-gray-700 mt-1">{app.parentName}</p>
            </div>
        </div>

        <div className="flex gap-2">
            {app.status === AdmissionStatus.PENDING && (
                <>
                    <button
                        onClick={() => onUpdateStatus(app._id, AdmissionStatus.SHORTLISTED)}
                        className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-bold hover:bg-emerald-600 hover:text-white transition-all"
                    >
                        Shortlist
                    </button>
                    <button
                        onClick={() => onUpdateStatus(app._id, AdmissionStatus.REJECTED)}
                        className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold hover:bg-rose-600 hover:text-white transition-all"
                    >
                        Reject
                    </button>
                </>
            )}
            {app.status === AdmissionStatus.SHORTLISTED && (
                <button
                    onClick={() => onUpdateStatus(app._id, AdmissionStatus.ADMITTED)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-md"
                >
                    Finalize Admission
                </button>
            )}
            <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                <MoreVertical size={20} />
            </button>
        </div>
    </div>
);

const StatusBadge: React.FC<{ status: AdmissionStatus }> = ({ status }) => {
    const config = {
        [AdmissionStatus.PENDING]: { color: 'amber', icon: <Clock size={12} /> },
        [AdmissionStatus.SHORTLISTED]: { color: 'blue', icon: <CheckCircle size={12} /> },
        [AdmissionStatus.ADMITTED]: { color: 'emerald', icon: <CheckCircle size={12} /> },
        [AdmissionStatus.REJECTED]: { color: 'rose', icon: <XCircle size={12} /> },
        [AdmissionStatus.WITHDRAWN]: { color: 'slate', icon: <XCircle size={12} /> }
    };

    const { color, icon } = config[status];

    return (
        <span className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-${color}-100 text-${color}-700`}>
            {icon}
            {status}
        </span>
    );
};

export default AdmissionManagementPage;
