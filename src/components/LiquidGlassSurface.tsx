import React from 'react';
import type { MaterialMode } from '../types/slovo';
import { getSurfaceClass, isGlassMaterial, normalizeMaterialMode } from '../lib/materials';

interface LiquidGlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  material: MaterialMode;
  radius?: 'outer' | 'card' | 'inner' | 'control';
  nested?: boolean;
  idunEarned?: boolean;
  children: React.ReactNode;
}

const RADIUS_CLASS: Record<NonNullable<LiquidGlassSurfaceProps['radius']>, string> = {
  outer: 'radius-outer',
  card: 'radius-card',
  inner: 'radius-inner',
  control: 'radius-control',
};

/**
 * Calibrated Optical Glass / Warm Paper Surface.
 * Supports Crystal, Prismatic Refraction, Smoked Glass, and Matte Warm Paper.
 * Enforces:
 * - Zero nested backdrop-filter (when `nested` is true, always uses matte inner surface)
 * - Concentric radii (28px / 24px / 16px / 12px)
 * - Dual-bevel Fresnel specular highlight with zero duplicate SVG filter IDs & zero interior blur distortion
 */
export const LiquidGlassSurface: React.FC<LiquidGlassSurfaceProps> = ({
  material,
  radius = 'card',
  nested = false,
  idunEarned = false,
  className = '',
  children,
  ...rest
}) => {
  const mat = normalizeMaterialMode(material);
  const glass = isGlassMaterial(mat) && !nested;

  const surfaceClass = nested
    ? 'no-nested-glass bg-[var(--slovo-bg-subtle)] border border-[var(--slovo-border)]'
    : getSurfaceClass(mat);

  return (
    <div
      className={`${surfaceClass} ${RADIUS_CLASS[radius]} ${idunEarned ? 'slovo-idun-rim' : ''} overflow-hidden ${className}`}
      {...rest}
    >
      {glass && (
        <>
          {/* Material-calibrated specular top-left Fresnel sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              background:
                mat === 'prismatic'
                  ? 'linear-gradient(132deg, rgba(255,255,255,0.68) 0%, rgba(125,141,255,0.14) 22%, rgba(240,171,72,0.12) 44%, transparent 66%)'
                  : mat === 'smoked'
                    ? 'linear-gradient(140deg, var(--glass-specular) 0%, transparent 30%, transparent 100%)'
                    : 'linear-gradient(135deg, var(--glass-specular) 0%, transparent 36%, transparent 100%)',
              opacity: mat === 'smoked' ? 0.30 : 0.48,
            }}
          />
          {/* Crisp top-edge optical bevel hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-0 h-px"
            style={{
              background:
                mat === 'prismatic'
                  ? 'linear-gradient(90deg, transparent, rgba(125,141,255,0.55), rgba(255,255,255,0.9), rgba(240,171,72,0.5), transparent)'
                  : 'linear-gradient(90deg, transparent, var(--glass-specular), transparent)',
              opacity: mat === 'smoked' ? 0.45 : 0.72,
            }}
          />
        </>
      )}
      <div className="relative z-[1]">{children}</div>
    </div>
  );
};
