import React, { useEffect, useState } from 'react';
import { Trophy, TrendingUp, Calendar, AlertCircle, FileText } from 'lucide-react';
import academicService from '../services/academic.service';
import { useAuth } from '../context/AuthContext';
import { Result } from '../types/user.types';

const ResultsPage: React.FC = () => {
    const { user } = useAuth();
    const [results, setResults] = useState<Result[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchResults = async () => {
            if (!user || (!user.id && !user._id)) return;

            try {
                setLoading(true);
                const res = await academicService.getResults((user.id || user._id) as string);
                setResults(res.data || []);
            } catch (err: any) {
                setError(err?.message || 'Failed to fetch results');
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, [user]);

    const getGradeColor = (grade: string) => {
        const g = grade.toUpperCase();
        if (g.startsWith('A')) return 'text-green-600 bg-green-50 border-green-100';
        if (g.startsWith('B')) return 'text-blue-600 bg-blue-50 border-blue-100';
        if (g.startsWith('C')) return 'text-orange-600 bg-orange-50 border-orange-100';
        return 'text-red-600 bg-red-50 border-red-100';
    };

    const calculatePercentage = (obtained: number, total: number) => {
        return Math.round((obtained / total) * 100);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Academic Results</h1>
                    <p className="text-gray-500 mt-1">View your performance across all examinations</p>
                </div>
                <div className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                    <Trophy className="h-8 w-8 text-yellow-500" />
                    <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Overall GPA</p>
                        <p className="text-xl font-bold text-gray-800">3.8 / 4.0</p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    {error}
                </div>
            )}

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white rounded-xl h-24 animate-pulse shadow-sm border border-gray-100"></div>
                    ))}
                </div>
            ) : results.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="h-20 w-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        < TrendingUp className="h-10 w-10" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800">No results published yet</h3>
                    <p className="text-gray-500 mt-2">Results will appear here once your teachers publish them.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {results.map((result) => (
                        <div
                            key={result._id}
                            className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group flex flex-col md:flex-row items-center p-6 gap-6"
                        >
                            <div className={`h-20 w-20 rounded-2xl flex items-center justify-center text-2xl font-black border-2 ${getGradeColor(result.grade)}`}>
                                {result.grade}
                            </div>

                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[10px] font-bold uppercase tracking-wider">
                                        {result.academicYear}
                                    </span>
                                    <h3 className="text-lg font-bold text-gray-800">{result.subject}</h3>
                                </div>
                                <p className="text-gray-500 font-medium">{result.examName}</p>
                                {result.remarks && <p className="text-xs text-gray-400 mt-2 italic">"{result.remarks}"</p>}
                            </div>

                            <div className="w-full md:w-48">
                                <div className="flex justify-between text-sm mb-1.5">
                                    <span className="text-gray-500 font-medium">Marks: <strong>{result.marksObtained} / {result.totalMarks}</strong></span>
                                    <span className="font-bold text-primary-600">{calculatePercentage(result.marksObtained, result.totalMarks)}%</span>
                                </div>
                                <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-primary-500 rounded-full"
                                        style={{ width: `${calculatePercentage(result.marksObtained, result.totalMarks)}%` }}
                                    ></div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 text-sm text-gray-400 border-l border-gray-100 pl-6 hidden md:flex">
                                <div className="text-center">
                                    <Calendar className="h-4 w-4 mx-auto mb-1" />
                                    <span className="text-[10px]">MAY 12, 2024</span>
                                </div>
                                <button className="p-2 hover:bg-gray-50 rounded-lg transition-colors group">
                                    <FileText className="h-5 w-5 group-hover:text-primary-600" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ResultsPage;
