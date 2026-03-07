import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Layout from './components/layout/Layout';
import LoadingSpinner from './components/common/LoadingSpinner';
import { UserRole } from './types/user.types';

// Lazy load pages for code splitting
const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const StudentsPage = lazy(() => import('./pages/StudentsPage'));
const AttendancePage = lazy(() => import('./pages/AttendancePage'));
const ReportCardPage = lazy(() => import('./pages/ReportCardPage'));
const ExamManagementPage = lazy(() => import('./pages/ExamManagementPage'));
const AdmissionManagementPage = lazy(() => import('./pages/AdmissionManagementPage'));
const LibraryManagementPage = lazy(() => import('./pages/LibraryManagementPage'));
const FeeManagementPage = lazy(() => import('./pages/FeeManagementPage'));
const StudentProfilePage = lazy(() => import('./pages/StudentProfilePage'));
const ClassesPage = lazy(() => import('./pages/ClassesPage'));
const TeachersPage = lazy(() => import('./pages/TeachersPage'));
const AssignmentsPage = lazy(() => import('./pages/AssignmentsPage'));
const ResultsPage = lazy(() => import('./pages/ResultsPage'));
const TimetablePage = lazy(() => import('./pages/TimetablePage'));
const DownloadsPage = lazy(() => import('./pages/DownloadsPage'));
const ManageAssignments = lazy(() => import('./pages/ManageAssignments'));
const RecordResults = lazy(() => import('./pages/RecordResults'));
const AcademicCalendar = lazy(() => import('./pages/AcademicCalendar'));
const ManageTimetable = lazy(() => import('./pages/ManageTimetable'));
const ManageMaterials = lazy(() => import('./pages/ManageMaterials'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const DisciplinePage = lazy(() => import('./pages/DisciplinePage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const ChangePasswordPage = lazy(() => import('./pages/ChangePasswordPage'));
const SessionsPage = lazy(() => import('./pages/SessionsPage'));
const EmailVerificationPage = lazy(() => import('./pages/EmailVerificationPage'));
const UsersManagementPage = lazy(() => import('./pages/UsersManagementPage'));
const AuditLogsPage = lazy(() => import('./pages/AuditLogsPage'));
const LeaveManagementPage = lazy(() => import('./pages/LeaveManagementPage'));
const StaffAttendancePage = lazy(() => import('./pages/StaffAttendancePage'));

// Protected route wrapper
const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: UserRole[] }) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const token = localStorage.getItem('token');

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <Suspense fallback={<LoadingSpinner />}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    path: '/forgot-password',
    element: (
      <Suspense fallback={<LoadingSpinner />}>
        <ForgotPasswordPage />
      </Suspense>
    ),
  },
  {
    path: '/reset-password',
    element: (
      <Suspense fallback={<LoadingSpinner />}>
        <ResetPasswordPage />
      </Suspense>
    ),
  },
  {
    path: '/verify-email',
    element: (
      <Suspense fallback={<LoadingSpinner />}>
        <EmailVerificationPage />
      </Suspense>
    ),
  },
  {
    path: '/',
    element: (
      <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<LoadingSpinner />}>
            <DashboardPage />
          </Suspense>
        ),
      },
      {
        path: 'students',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER]}>
            <Suspense fallback={<LoadingSpinner />}>
              <StudentsPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'users/manage',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL]}>
            <Suspense fallback={<LoadingSpinner />}>
              <UsersManagementPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'audit-logs',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL]}>
            <Suspense fallback={<LoadingSpinner />}>
              <AuditLogsPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'students/:id',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <StudentProfilePage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'teachers',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER]}>
            <Suspense fallback={<LoadingSpinner />}>
              <TeachersPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'attendance',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <AttendancePage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'reports',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <ReportCardPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'exams',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <ExamManagementPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'admissions',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL]}>
            <Suspense fallback={<LoadingSpinner />}>
              <AdmissionManagementPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'library',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <LibraryManagementPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'fees',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <FeeManagementPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'classes',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL]}>
            <Suspense fallback={<LoadingSpinner />}>
              <ClassesPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'assignments',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <AssignmentsPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'results',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <ResultsPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'timetable',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <TimetablePage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'downloads',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <DownloadsPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'assignments/manage',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER]}>
            <Suspense fallback={<LoadingSpinner />}>
              <ManageAssignments />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'results/manage',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER]}>
            <Suspense fallback={<LoadingSpinner />}>
              <RecordResults />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'calendar',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <AcademicCalendar />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'timetable/manage',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER]}>
            <Suspense fallback={<LoadingSpinner />}>
              <ManageTimetable />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'materials/manage',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER]}>
            <Suspense fallback={<LoadingSpinner />}>
              <ManageMaterials />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'notifications',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <NotificationsPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'discipline',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <DisciplinePage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'change-password',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <ChangePasswordPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'sessions',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT]}>
            <Suspense fallback={<LoadingSpinner />}>
              <SessionsPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'teacher-leaves',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL, UserRole.TEACHER]}>
            <Suspense fallback={<LoadingSpinner />}>
              <LeaveManagementPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'staff-attendance',
        element: (
          <ProtectedRoute allowedRoles={[UserRole.PRINCIPAL]}>
            <Suspense fallback={<LoadingSpinner />}>
              <StaffAttendancePage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export default router;