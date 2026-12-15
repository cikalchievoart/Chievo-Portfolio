import React from 'react';

export interface AppButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
}

export default function AppButton({
  variant = 'primary',
  className = '',
  type = 'button',
  children,
  ...props
}: AppButtonProps) {
  const styles = {
    primary:
      'bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315] border-transparent font-semibold',
    secondary:
      'bg-[#F6F4EF] dark:bg-[#20242A] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]/80 text-[#141619] dark:text-[#F3F2EE] border-[#141619]/15 dark:border-[#F3F2EE]/15 font-medium',
    danger:
      'bg-[#FEE2E2]/60 dark:bg-[#7F1D1D]/30 hover:bg-[#FEE2E2] dark:hover:bg-[#7F1D1D]/50 text-[#991B1B] dark:text-[#FCA5A5] border-[#B91C1C]/25 dark:border-[#FCA5A5]/25 font-medium',
    ghost:
      'bg-transparent hover:bg-[#ECE8DF] dark:hover:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] border-transparent font-medium',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md border text-sm transition-colors disabled:opacity-60 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
