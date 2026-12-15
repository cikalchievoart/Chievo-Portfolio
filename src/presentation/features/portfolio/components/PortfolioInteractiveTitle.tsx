'use client';

import React from 'react';

interface PortfolioInteractiveTitleProps {
  name?: string;
  className?: string;
}

export default function PortfolioInteractiveTitle({
  name = 'Cikal Chievo Arment',
  className = '',
}: PortfolioInteractiveTitleProps) {
  const parts = name.trim().split(' ');
  const lastName = parts.length > 1 ? parts.pop() : '';
  const firstName = parts.join(' ');

  return (
    <h1
      className={`font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-[#141619] dark:text-[#F3F2EE] ${className}`}
    >
      <span className="block">{firstName}</span>
      {lastName && (
        <span className="block text-[#A3320F] dark:text-[#F4784E]">{lastName}</span>
      )}
    </h1>
  );
}
