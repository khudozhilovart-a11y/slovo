import React from 'react';

interface IdunSeedMarkProps {
  size?: number;
  className?: string;
}

/**
 * 5-petal Idun (Iðunn) Evergreen Mastery Bloom
 * Shown ONLY on genuinely earned mastery milestones.
 */
export const IdunSeedMark: React.FC<IdunSeedMarkProps> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <g transform="translate(16 16)">
      {[0, 72, 144, 216, 288].map((deg) => (
        <path
          key={deg}
          d="M0 -13 C3.4 -8 3.4 -2.8 0 0 C-3.4 -2.8 -3.4 -8 0 -13 Z"
          fill="#C59B5F"
          fillOpacity="0.92"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle cx="0" cy="0" r="3" fill="var(--slovo-emerald)" />
    </g>
  </svg>
);
