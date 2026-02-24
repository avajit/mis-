import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Users, Calendar, BookOpen, GraduationCap, ClipboardList, Trophy, Table as TableIcon, Download, Shield, Settings, Monitor } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/user.types';

const Sidebar: React.FC = () => {
  const { user } = useAuth();

  const menuItems = [
    {
      icon: <Home className="h-5 w-5" />,
      label: 'Dashboard',
      path: '/',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
      icon: <Users className="h-5 w-5" />,
      label: 'Students',
      path: '/students',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER],
    },
    {
      icon: <Shield className="h-5 w-5" />,
      label: 'User Management',
      path: '/users/manage',
      roles: [UserRole.PRINCIPAL],
    },
    {
      icon: <GraduationCap className="h-5 w-5" />,
      label: 'Teachers',
      path: '/teachers',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER],
    },
    {
      icon: <Calendar className="h-5 w-5" />,
      label: 'Attendance',
      path: '/attendance',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
      icon: <BookOpen className="h-5 w-5" />,
      label: 'Classes',
      path: '/classes',
      roles: [UserRole.PRINCIPAL],
    },
    {
      icon: <Shield className="h-5 w-5" />,
      label: 'Discipline',
      path: '/discipline',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
      icon: <ClipboardList className="h-5 w-5" />,
      label: 'Assignments',
      path: '/assignments',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
      icon: <Trophy className="h-5 w-5" />,
      label: 'Results',
      path: '/results',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
      icon: <TableIcon className="h-5 w-5" />,
      label: 'Timetable',
      path: '/timetable',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
      icon: <Download className="h-5 w-5" />,
      label: 'Study Materials',
      path: '/downloads',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
      icon: <Calendar className="h-5 w-5" />,
      label: 'Academic Calendar',
      path: '/calendar',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
      icon: <ClipboardList className="h-5 w-5" />,
      label: 'Manage Assignments',
      path: '/assignments/manage',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER],
    },
    {
      icon: <Trophy className="h-5 w-5" />,
      label: 'Record Results',
      path: '/results/manage',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER],
    },
    {
      icon: <TableIcon className="h-5 w-5" />,
      label: 'Update Timetable',
      path: '/timetable/manage',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER],
    },
    {
      icon: <BookOpen className="h-5 w-5" />,
      label: 'Manage Materials',
      path: '/materials/manage',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER],
    },
    {
      icon: <Settings className="h-5 w-5" />,
      label: 'Security',
      path: '/change-password',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
      icon: <Monitor className="h-5 w-5" />,
      label: 'Active Sessions',
      path: '/sessions',
      roles: [UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.STUDENT],
    },
  ];

  const filteredItems = menuItems.filter(item =>
    item.roles.includes(user?.role as UserRole)
  );

  return (
    <aside className="bg-white rounded-lg shadow-md p-4">
      <nav className="space-y-2">
        {filteredItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-md transition-colors ${isActive
                ? 'bg-primary-50 text-primary-700 border-l-4 border-primary-600'
                : 'text-gray-600 hover:bg-gray-50'
              }`
            }
          >
            {item.icon}
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;