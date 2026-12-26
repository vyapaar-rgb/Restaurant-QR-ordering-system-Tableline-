import React from 'react';

interface BrandMarkProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md';
  showWordmark?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'dark',
  size = 'md',
  showWordmark = true,
}) => {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textClass =
    variant === 'light'
      ? 'text-[#F8F6F0]'
      : 'text-[#173D32]';
  const wordSize = size === 'sm' ? 'text-[15px]' : 'text-[18px]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        className={`${iconSize} shrink-0`}
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="10"
          fill={variant === 'light' ? '#F8F6F0' : '#173D32'}
        />
        <path
          d="M12 16.5V12.5H16"
          stroke={variant === 'light' ? '#173D32' : '#F8F6F0'}
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 12.5H28V16.5"
          stroke={variant === 'light' ? '#173D32' : '#F8F6F0'}
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 23.5V27.5H16"
          stroke={variant === 'light' ? '#173D32' : '#F8F6F0'}
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 27.5H28V23.5"
          stroke={variant === 'light' ? '#173D32' : '#F8F6F0'}
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="17"
          y="17"
          width="6"
          height="6"
          rx="1.5"
          fill="#3B7657"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-display font-semibold tracking-[-0.03em] leading-none ${wordSize} ${textClass}`}
        >
          tableline
        </span>
      )}
    </span>
  );
};
