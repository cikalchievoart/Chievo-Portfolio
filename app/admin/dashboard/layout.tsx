import React from 'react';
import AdminShell from '@presentation/features/admin/layout/AdminShell';

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
