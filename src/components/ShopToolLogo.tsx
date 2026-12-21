import React from 'react';

interface ShopToolLogoProps {
  onDark?: boolean;
  className?: string;
}

export const ShopToolLogo: React.FC<ShopToolLogoProps> = ({
  onDark = true,
  className = '',
}) => {
  return (
    <div
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      aria-label="ShopTool"
    >
      {/* Minimalist 2x2 ShopTool Bento Icon Mark */}
      <svg
        width="38"
        height="38"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-9.5 w-9.5 shrink-0"
      >
        <rect
          width="64"
          height="64"
          rx="18"
          fill={onDark ? '#DCEEFF' : '#0A2342'}
        />

        {/* Top-left: QR finder square */}
        <rect
          x="15.1"
          y="15.1"
          width="12.8"
          height="12.8"
          rx="2.8"
          stroke={onDark ? '#0A2342' : '#FFFFFF'}
          strokeWidth="3.2"
        />
        <rect
          x="19"
          y="19"
          width="5"
          height="5"
          rx="1.4"
          fill={onDark ? '#0A2342' : '#DCEEFF'}
        />

        {/* Top-right: precision plus dot */}
        <circle
          cx="42.5"
          cy="21.5"
          r="8"
          fill={onDark ? '#0A2342' : '#DCEEFF'}
        />
        <path
          d="M42.5 17.5V25.5M38.5 21.5H46.5"
          stroke={onDark ? '#DCEEFF' : '#0A2342'}
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Bottom-left: unit ruler / calc bars */}
        <rect
          x="13.5"
          y="34.5"
          width="16"
          height="16"
          rx="4.2"
          fill={onDark ? '#FFFFFF' : '#DCEEFF'}
        />
        <path
          d="M18 40.3H25"
          stroke="#0A2342"
          strokeWidth="2.7"
          strokeLinecap="round"
        />
        <path
          d="M18 44.8H22.8"
          stroke="#0A2342"
          strokeOpacity="0.52"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Bottom-right: quick arrow utility tile */}
        <rect
          x="34.5"
          y="34.5"
          width="16"
          height="16"
          rx="4.2"
          fill={onDark ? '#183C6B' : '#FFFFFF'}
        />
        <path
          d="M39.5 45.5L45.5 39.5M45.5 39.5H40.8M45.5 39.5V44.2"
          stroke={onDark ? '#DCEEFF' : '#0A2342'}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Clean Minimalist Wordmark: Shop (Tool) */}
      <span className="inline-flex items-center gap-[5px] font-display text-[21px] sm:text-[23px] font-extrabold leading-none tracking-[-0.04em]">
        <span className={onDark ? 'text-white' : 'text-[#0A2342] dark:text-white'}>
          Shop
        </span>
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-[4px] text-[17px] sm:text-[18px] font-extrabold leading-none tracking-[-0.03em] ${
            onDark
              ? 'bg-[#DCEEFF] text-[#0A2342]'
              : 'bg-[#0A2342] text-white dark:bg-[#DCEEFF] dark:text-[#0A2342]'
          }`}
        >
          Tool
        </span>
      </span>
    </div>
  );
};
