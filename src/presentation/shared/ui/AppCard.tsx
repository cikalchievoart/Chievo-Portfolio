import React from 'react';

export interface AppCardProps {
  children: React.ReactNode;
  className?: string;
}

export default function AppCard({ children, className = '' }: AppCardProps) {
  return (
    <div
      className={`rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 ${className}`}
    >
      {children}
    </div>
  );
}
