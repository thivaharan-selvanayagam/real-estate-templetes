// src/components/ui/AnimatedButton.tsx
import React from 'react';

interface AnimatedButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  className?: string;
}

export default function AnimatedButton({
  href,
  children,
  variant = 'primary',
  className = '',
  ...props
}: AnimatedButtonProps) {
  const bgClass =
    variant === 'primary'
      ? 'bg-primary group-hover:bg-primary/90 text-white'
      : 'bg-secondary group-hover:bg-secondary/90 text-white';

  return (
    <a
      href={href}
      className={`group inline-flex items-center gap-2.5 focus:outline-none ${className}`}
      {...props}
    >
      {/* Text Pill with Rolling Animation */}
      <span
        className={`relative ${bgClass} font-semibold px-7 h-12 rounded-full text-base transition-colors shadow-sm overflow-hidden inline-flex items-center justify-center`}
      >
        {/* Default Text */}
        <span className="inline-block transition-transform duration-300 ease-out group-hover:-translate-y-[150%]">
          {children}
        </span>
        {/* Rolling Incoming Text */}
        <span className="absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-out translate-y-[150%] group-hover:translate-y-0">
          {children}
        </span>
      </span>

      {/* Circle Arrow with Rotation Animation */}
      <span
        className={`w-12 h-12 ${bgClass} rounded-full flex items-center justify-center transition-colors shadow-sm shrink-0`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5 transition-transform duration-300 ease-out group-hover:rotate-45"
        >
          <path d="M7 17L17 7" />
          <path d="M7 7h10v10" />
        </svg>
      </span>
    </a>
  );
}