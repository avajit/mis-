import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, School, ArrowRight } from 'lucide-react';
import { authService } from '../services/auth.service';

const EmailVerificationPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();
    const token = searchParams.get('token');

    useEffect(() => {
        if (token) {
            handleVerify();
        } else {
            setStatus('error');
            setMessage('Verification token is missing.');
        }
    }, [token]);

    const handleVerify = async () => {
        try {
            const res = await authService.verifyEmail(token!);
            if (res.success) {
                setStatus('success');
                setMessage(res.message);
            } else {
                setStatus('error');
                setMessage(res.message);
            }
        } catch (err: any) {
            setStatus('error');
            setMessage(err.response?.data?.message || 'Email verification failed.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center">
                    <div className="flex items-center space-x-2 text-primary-600">
                        <School className="h-10 w-10" />
                        <span className="text-2xl font-bold text-gray-900 tracking-tight">School MIS</span>
                    </div>
                </div>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 text-center">
                    {status === 'loading' && (
                        <div className="flex flex-col items-center">
                            <Loader2 className="h-12 w-12 text-primary-600 animate-spin mb-4" />
                            <h2 className="text-xl font-semibold text-gray-900">Verifying your email...</h2>
                            <p className="mt-2 text-gray-500">Please wait while we confirm your identity.</p>
                        </div>
                    )}

                    {status === 'success' && (
                        <div className="flex flex-col items-center">
                            <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                                <CheckCircle className="h-10 w-10 text-green-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Verification Successful!</h2>
                            <p className="mt-2 text-gray-600">{message}</p>
                            <button
                                onClick={() => navigate('/login')}
                                className="mt-6 w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                            >
                                Go to Login
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </button>
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="flex flex-col items-center">
                            <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                                <XCircle className="h-10 w-10 text-red-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Verification Failed</h2>
                            <p className="mt-2 text-red-600">{message}</p>
                            <div className="mt-6 flex flex-col space-y-3 w-full">
                                <Link
                                    to="/login"
                                    className="text-primary-600 hover:text-primary-500 text-sm font-medium"
                                >
                                    Back to Login
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmailVerificationPage;
