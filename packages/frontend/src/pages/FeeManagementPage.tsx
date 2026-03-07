import React, { useState, useEffect } from 'react';
import {
    CreditCard,
    Plus,
    Search,
    FileText,
    AlertCircle,
    CheckCircle2,
    Clock,
    TrendingUp,
    Download,
    Filter,
    MoreVertical,
    ChevronRight,
    User as UserIcon
} from 'lucide-react';
import feeService from '../services/fee.service';
import { classService } from '../services/class.service';
import { useAuth } from '../context/AuthContext';
import { UserRole, FeeStructure as IFeeStructure } from '../types/user.types';
import LoadingSpinner from '../components/common/LoadingSpinner';

const FeeManagementPage: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'structures' | 'student-fees' | 'reports'>('structures');
    const [loading, setLoading] = useState(true);
    const [structures, setStructures] = useState<IFeeStructure[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [classes, setClasses] = useState<any[]>([]);
    const [selectedClass, setSelectedClass] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const [structuresRes, statsRes, classesRes] = await Promise.all([
                feeService.getFeeStructures(),
                feeService.getDashboardStats(),
                classService.getAllClasses()
            ]);
            setStructures(structuresRes.data || []);
            setStats(statsRes.data);
            setClasses(classesRes.data || []);
        } catch (error) {
            console.error('Error fetching fee data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Fee Management</h1>
                    <p className="text-gray-500 mt-1">Manage school fees, payments, and financial reports</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-all font-medium shadow-sm">
                        <Download size={18} />
                        Export Report
                    </button>
                    {user?.role === UserRole.PRINCIPAL && (
                        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 rounded-xl text-white hover:bg-indigo-700 transition-all font-medium shadow-md shadow-indigo-100">
                            <Plus size={18} />
                            Add Fee Structure
                        </button>
                    )}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Collected"
                    value={`₹${stats?.totalCollected?.toLocaleString() || 0}`}
                    icon={<TrendingUp className="text-emerald-600" />}
                    trend="+12% from last month"
                    color="emerald"
                />
                <StatCard
                    title="Total Pending"
                    value={`₹${stats?.totalPending?.toLocaleString() || 0}`}
                    icon={<Clock className="text-amber-600" />}
                    trend="Due from 145 students"
                    color="amber"
                />
                <StatCard
                    title="Overdue"
                    value={stats?.overdueCount || 0}
                    icon={<AlertCircle className="text-rose-600" />}
                    trend="Critical attention needed"
                    color="rose"
                />
                <StatCard
                    title="Paid Count"
                    value={stats?.paidCount || 0}
                    icon={<CheckCircle2 className="text-indigo-600" />}
                    trend="85% completion rate"
                    color="indigo"
                />
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="flex border-b border-gray-100 px-6">
                    <TabButton
                        active={activeTab === 'structures'}
                        onClick={() => setActiveTab('structures')}
                        label="Fee Structures"
                    />
                    <TabButton
                        active={activeTab === 'student-fees'}
                        onClick={() => setActiveTab('student-fees')}
                        label="Student Fees"
                    />
                    <TabButton
                        active={activeTab === 'reports'}
                        onClick={() => setActiveTab('reports')}
                        label="Financial Reports"
                    />
                </div>

                <div className="p-6">
                    {activeTab === 'structures' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center gap-4">
                                <div className="relative flex-1 max-w-md">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search fee structures..."
                                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <div className="flex items-center gap-3">
                                    <Filter size={18} className="text-gray-400" />
                                    <select
                                        className="border border-gray-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                                        value={selectedClass}
                                        onChange={(e) => setSelectedClass(e.target.value)}
                                    >
                                        <option value="">All Classes</option>
                                        {classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {structures.length > 0 ? (
                                    structures.map((fs) => (
                                        <FeeStructureCard key={fs._id} structure={fs} />
                                    ))
                                ) : (
                                    <div className="col-span-full py-12 text-center text-gray-500">
                                        No fee structures found. Create one to get started.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'student-fees' && (
                        <div className="space-y-6 text-center py-20">
                            <UserIcon size={48} className="mx-auto text-gray-300" />
                            <div>
                                <h3 className="text-lg font-medium text-gray-900">Student Fee Tracking</h3>
                                <p className="text-gray-500">Search for a student to view their fee history and record payments.</p>
                            </div>
                            <div className="max-w-md mx-auto relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Enter Student ID or Name..."
                                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'reports' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="p-6 bg-slate-50 rounded-2xl border border-dashed border-gray-200 flex items-center gap-4 hover:border-indigo-300 transition-colors cursor-pointer group">
                                    <div className="p-3 bg-white rounded-xl shadow-sm group-hover:bg-indigo-50 transition-colors">
                                        <FileText className="text-indigo-600" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-900">Class Collection Report</h4>
                                        <p className="text-sm text-gray-500">Summary of fees collected vs pending per class</p>
                                    </div>
                                    <ChevronRight className="ml-auto text-gray-400" />
                                </div>
                                <div className="p-6 bg-slate-50 rounded-2xl border border-dashed border-gray-200 flex items-center gap-4 hover:border-rose-300 transition-colors cursor-pointer group">
                                    <div className="p-3 bg-white rounded-xl shadow-sm group-hover:bg-rose-50 transition-colors">
                                        <AlertCircle className="text-rose-600" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-gray-900">Overdue List</h4>
                                        <p className="text-sm text-gray-500">Detailed list of students with overdue payments</p>
                                    </div>
                                    <ChevronRight className="ml-auto text-gray-400" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Sub-components
const StatCard: React.FC<{ title: string, value: string | number, icon: React.ReactNode, trend: string, color: string }> = ({ title, value, icon, trend, color }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start">
            <div className={`p-2 bg-${color}-50 rounded-lg`}>{icon}</div>
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{title}</span>
        </div>
        <div className="mt-4">
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="flex items-center gap-1 mt-1">
                <span className="text-xs text-gray-500 font-medium">{trend}</span>
            </div>
        </div>
    </div>
);

const TabButton: React.FC<{ active: boolean, onClick: () => void, label: string }> = ({ active, onClick, label }) => (
    <button
        onClick={onClick}
        className={`px-4 py-4 text-sm font-medium transition-all relative ${active ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'
            }`}
    >
        {label}
        {active && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />}
    </button>
);

const FeeStructureCard: React.FC<{ structure: IFeeStructure }> = ({ structure }) => (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 hover:border-indigo-200 transition-all hover:shadow-lg hover:shadow-indigo-50/50 group">
        <div className="flex justify-between items-start mb-4">
            <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                <CreditCard size={20} />
            </div>
            <button className="text-gray-400 hover:text-gray-600">
                <MoreVertical size={18} />
            </button>
        </div>
        <h3 className="font-bold text-gray-900 text-lg">{structure.name}</h3>
        <p className="text-gray-500 text-sm mt-1 mb-4 line-clamp-2">{structure.description || 'No description provided.'}</p>

        <div className="space-y-3">
            <div className="flex justify-between text-sm">
                <span className="text-gray-400">Class</span>
                <span className="font-semibold text-gray-900">{(structure.class as any)?.className || 'All'}</span>
            </div>
            <div className="flex justify-between text-sm">
                <span className="text-gray-400">Frequency</span>
                <span className="capitalize font-medium text-gray-700">{structure.frequency}</span>
            </div>
            <div className="pt-4 border-t border-gray-50 mt-4 flex justify-between items-center">
                <span className="text-xs font-medium text-gray-400 uppercase tracking-tight">Amount</span>
                <span className="text-xl font-bold text-indigo-600">₹{structure.amount.toLocaleString()}</span>
            </div>
        </div>
    </div>
);

export default FeeManagementPage;
