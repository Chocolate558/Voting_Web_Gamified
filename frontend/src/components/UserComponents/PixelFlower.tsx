import React, { useEffect, useRef } from 'react';

interface LilyConfig {
  id: number;
  /** Horizontal position across the container (0% to 100%) */
  leftPercent: number;
  /** Scale multiplier for depth variation */
  scale: number;
  /** Phase offset so flowers don't sway in robotic unison */
  phaseOffset: number;
  /** Z-index for foreground/background layering */
  zIndex: number;
}

export interface SpiderLilyFieldProps {
  /** Number of blue spider lilies to render */
  count?: number;
  /** Height of the flower bed container in px */
  height?: number;
  /** Maximum sway angle in degrees */
  maxAngle?: number;
  /** Radius in pixels within which cursor/touch pushes the flowers */
  interactionRadius?: number;
}

// Pre-configured deterministic layout so SSR/hydration doesn't mismatch
const DEFAULT_LILIES: LilyConfig[] = [
  { id: 1, leftPercent: 8, scale: 0.85, phaseOffset: 0.0, zIndex: 1 },
  { id: 2, leftPercent: 18, scale: 1.1, phaseOffset: 1.2, zIndex: 3 },
  { id: 3, leftPercent: 29, scale: 0.75, phaseOffset: 2.4, zIndex: 1 },
  { id: 4, leftPercent: 41, scale: 1.0, phaseOffset: 0.7, zIndex: 2 },
  { id: 5, leftPercent: 53, scale: 1.2, phaseOffset: 1.9, zIndex: 3 },
  { id: 6, leftPercent: 64, scale: 0.8, phaseOffset: 3.1, zIndex: 1 },
  { id: 7, leftPercent: 76, scale: 1.05, phaseOffset: 1.5, zIndex: 2 },
  { id: 8, leftPercent: 88, scale: 0.9, phaseOffset: 2.8, zIndex: 2 },
];

/**
 * 24x28 Pixel Art Blue Spider Lily SVG
 * Features backward-curling electric blue petals and long arching stamens
 */
const BlueSpiderLilySprite: React.FC<{ size: number }> = ({ size }) => (
  <svg
    width={size}
    height={size * (28 / 24)}
    viewBox="0 0 24 28"
    shapeRendering="crispEdges"
    style={{ imageRendering: 'pixelated', display: 'block' }}
  >
    {/* Long Arching Stamens (Ice Cyan / White tips) */}
    {/* Left stamen */}
    <rect x="4" y="3" width="1" height="1" fill="#E0FBFC" />
    <rect x="5" y="4" width="1" height="2" fill="#90E0EF" />
    <rect x="6" y="6" width="2" height="1" fill="#48CAE4" />
    <rect x="8" y="7" width="2" height="1" fill="#00B4D8" />
    {/* Center-left stamen */}
    <rect x="8" y="1" width="1" height="1" fill="#E0FBFC" />
    <rect x="9" y="2" width="1" height="3" fill="#90E0EF" />
    <rect x="10" y="5" width="1" height="3" fill="#48CAE4" />
    {/* Center-right stamen */}
    <rect x="15" y="1" width="1" height="1" fill="#E0FBFC" />
    <rect x="14" y="2" width="1" height="3" fill="#90E0EF" />
    <rect x="13" y="5" width="1" height="3" fill="#48CAE4" />
    {/* Right stamen */}
    <rect x="19" y="3" width="1" height="1" fill="#E0FBFC" />
    <rect x="18" y="4" width="1" height="2" fill="#90E0EF" />
    <rect x="16" y="6" width="2" height="1" fill="#48CAE4" />
    <rect x="14" y="7" width="2" height="1" fill="#00B4D8" />

    {/* Curling Spider Lily Petals (Deep Sapphire -> Electric Blue -> Cyan) */}
    {/* Upper flaring petals */}
    <rect x="5" y="7" width="3" height="1" fill="#0096C7" />
    <rect x="4" y="8" width="2" height="1" fill="#48CAE4" />
    <rect x="16" y="7" width="3" height="1" fill="#0096C7" />
    <rect x="18" y="8" width="2" height="1" fill="#48CAE4" />

    {/* Mid-arching petals */}
    <rect x="7" y="8" width="10" height="2" fill="#0077B6" />
    <rect x="3" y="10" width="5" height="1" fill="#0096C7" />
    <rect x="2" y="11" width="2" height="2" fill="#48CAE4" />
    <rect x="16" y="10" width="5" height="1" fill="#0096C7" />
    <rect x="20" y="11" width="2" height="2" fill="#48CAE4" />

    {/* Lower drooping curling petals */}
    <rect x="8" y="10" width="8" height="2" fill="#023E8A" />
    <rect x="5" y="12" width="4" height="1" fill="#0077B6" />
    <rect x="4" y="13" width="2" height="2" fill="#00B4D8" />
    <rect x="15" y="12" width="4" height="1" fill="#0077B6" />
    <rect x="18" y="13" width="2" height="2" fill="#00B4D8" />

    {/* Center Flower Core / Receptacle */}
    <rect x="10" y="9" width="4" height="3" fill="#48CAE4" />
    <rect x="11" y="12" width="2" height="2" fill="#2A9D8F" />

    {/* Slender Green Stem */}
    <rect x="11" y="14" width="2" height="14" fill="#1B4332" />
    <rect x="11" y="14" width="1" height="14" fill="#2D6A4F" />
  </svg>
);

export default function SpiderLilyField({
  count = 8,
  height = 180,
  maxAngle = 28,
  interactionRadius = 220,
}: SpiderLilyFieldProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const flowerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const currentAnglesRef = useRef<number[]>([]);
  const pointerPosRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  // Slice or repeat default layout based on requested count
  const lilies: LilyConfig[] = Array.from({ length: count }, (_, idx) => {
    const base = DEFAULT_LILIES[idx % DEFAULT_LILIES.length];
    return {
      ...base,
      id: idx,
      leftPercent: ((idx + 0.5) / count) * 92 + 4, // Evenly spread with slight padding
    };
  });

  useEffect(() => {
    currentAnglesRef.current = new Array(lilies.length).fill(0);
    let animationFrameId: number;

    const updatePointer = (e: PointerEvent): void => {
      pointerPosRef.current = {
        x: e.clientX,
        y: e.clientY,
        active: true,
      };
    };

    const clearPointer = (): void => {
      pointerPosRef.current.active = false;
    };

    const animate = (time: number): void => {
      const pointer = pointerPosRef.current;

      lilies.forEach((lily, index) => {
        const el = flowerRefs.current[index];
        if (!el) return;

        // 1. Gentle staggered wind wave across the field
        const windWave: number =
          Math.sin(time / 700 + lily.phaseOffset) * 4 +
          Math.cos(time / 1100 + lily.phaseOffset * 0.5) * 2;

        // 2. Proximity push from cursor / mobile touch
        let interactionAngle = 0;
        if (pointer.active) {
          const rect = el.getBoundingClientRect();
          const flowerCenterX = rect.left + rect.width / 2;
          const flowerCenterY = rect.top + rect.height / 2;

          const dx = flowerCenterX - pointer.x;
          const dy = flowerCenterY - pointer.y;
          const distance = Math.hypot(dx, dy);

          if (distance < interactionRadius) {
            // Smooth falloff: stronger push the closer the pointer is
            const strength = 1 - distance / interactionRadius;
            // Push away from the finger/cursor like brushing through flowers
            const direction = dx >= 0 ? 1 : -1;
            interactionAngle = direction * strength * maxAngle;
          }
        }

        const targetAngle = windWave + interactionAngle;
        const prevAngle = currentAnglesRef.current[index] ?? 0;

        // Smooth spring interpolation
        const nextAngle = prevAngle + (targetAngle - prevAngle) * 0.1;
        currentAnglesRef.current[index] = nextAngle;

        el.style.transform = `translateX(-50%) scale(${lily.scale}) rotate(${nextAngle.toFixed(2)}deg)`;
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', updatePointer);
    window.addEventListener('pointerdown', updatePointer);
    window.addEventListener('pointerup', clearPointer);
    window.addEventListener('pointercancel', clearPointer);

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', updatePointer);
      window.removeEventListener('pointerdown', updatePointer);
      window.removeEventListener('pointerup', clearPointer);
      window.removeEventListener('pointercancel', clearPointer);
      cancelAnimationFrame(animationFrameId);
    };
  }, [lilies.length, maxAngle, interactionRadius]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: `${height}px`,
        overflow: 'hidden',
        touchAction: 'none',
        userSelect: 'none',
      }}
    >
      {lilies.map((lily, index) => (
        <div
          key={lily.id}
          ref={(el) => {
            flowerRefs.current[index] = el;
          }}
          style={{
            position: 'absolute',
            bottom: 0,
            left: `${lily.leftPercent}%`,
            zIndex: lily.zIndex,
            transformOrigin: 'bottom center',
            transform: `translateX(-50%) scale(${lily.scale})`,
            willChange: 'transform',
          }}
        >
          <BlueSpiderLilySprite size={96} />
        </div>
      ))}
    </div>
  );
}
