import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { MemberDashboard } from './MemberDashboard';
import { CaddieDashboard } from './CaddieDashboard';
import { AdminDashboard } from './AdminDashboard';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  switch (user.role) {
    case 'member':
      return <MemberDashboard />;
    case 'caddie':
      return <CaddieDashboard />;
    case 'admin':
      return <AdminDashboard />;
    default:
      return <MemberDashboard />;
  }
};
