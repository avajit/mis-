import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { School, LogOut, User as UserIcon, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { notificationService } from '../../services/notification.service';
import { UserRole } from '../../types/user.types';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = React.useState(0);

  React.useEffect(() => {
    if (user) {
      const fetchUnreadCount = async () => {
        try {
          const res = await notificationService.getUnreadCount();
          setUnreadCount(res.data?.count || 0);
        } catch (error) {
          console.error('Error fetching unread count:', error);
        }
      };
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 60000); // Refresh every minute
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case UserRole.PRINCIPAL:
        return 'Principal';
      case UserRole.TEACHER:
        return 'Teacher';
      case UserRole.STUDENT:
        return 'Student';
      default:
        return 'User';
    }
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Link to="/" className="flex items-center space-x-2">
              <School className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-800">School MIS</span>
            </Link>

            {user && user.role !== UserRole.STUDENT && (
              <div className="hidden md:flex space-x-4">
                <Link to="/" className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md transition-colors">
                  Dashboard
                </Link>
                <Link to="/students" className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md transition-colors">
                  Students
                </Link>
                <Link to="/attendance" className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md transition-colors">
                  Attendance
                </Link>
                {user.role === UserRole.PRINCIPAL && (
                  <Link to="/classes" className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md transition-colors">
                    Classes
                  </Link>
                )}
              </div>
            )}
          </div>

          {user && (
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center overflow-hidden border border-primary-200">
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={user.fullName || 'User'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserIcon className="h-5 w-5 text-primary-600" />
                  )}
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-semibold text-gray-800 leading-tight">{user.fullName || 'User'}</p>
                  <p className="text-xs text-gray-500">{getRoleLabel(user.role)}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Link
                  to="/notifications"
                  className="relative text-gray-600 hover:text-primary-600 p-2 rounded-full transition-all hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  title="Notifications"
                >
                  <Bell className="h-6 w-6" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white ring-2 ring-white">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 text-gray-600 hover:text-red-600 px-3 py-2 rounded-md transition-colors hover:bg-red-50"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="hidden md:inline font-medium">Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;