import React, { useEffect, useMemo, useRef } from 'react';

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
  /** Falloff radius in px for the pointer "wind". Larger = more flowers react. */
  interactionRadius?: number;
  /** Rendered width of one flower sprite in px */
  flowerSize?: number;
}

/* ------------------------------------------------------------------ */
/*  Pixel-art sprite data                                              */
/* ------------------------------------------------------------------ */

const PIXEL_COLORS: Record<string, string> = {
  '2': '#0077B6',
  '3': '#0096C7',
  '4': '#00B4D8',
  '5': '#48CAE4',
  '6': '#90E0EF',
  '7': '#CAF0F8',
  '8': '#E0FBFC',
  's': '#1B4332', // stem shadow
  'S': '#2D6A4F', // stem highlight
  'g': '#2A9D8F', // receptacle
};

/**
 * 21x27 blue spider lily.
 * Layout: 6 stamens fanning up with bright tips, 4 recurved petals,
 * a small green receptacle, and a 3px stem.
 */
const SPRITE_ROWS: string[] = [
  '....8...8...8...8....', // stamen tips
  '....7...7...7...7....',
  '.....6..6...6..6.....',
  '.8...6...6.6...6...8.', // outer stamen tips
  '.7....6..6.6..6....7.',
  '..6...6..6.6..6...6..',
  '...5...5.5.5.5...5...',
  '....5..5.5.5.5..5....',
  '.....5..55.55..5.....',
  '......4.44.44.4......',
  '.......4.444.4.......', // stamens converging
  '.2......33333......2.', // petal tips (left / right)
  '..222....333....222..',
  '.....333.444.333.....', // petal bases + flower core
  '........3ggg3........', // receptacle
  '........2sSs2........', // petals meet stem
  '.......2.sSs.2.......',
  '......2..sSs..2......',
  '.....2...sSs...2.....',
  '....2....sSs....2....', // drooping petal tips
  '.........sSs.........',
  '.........sSs.........',
  '.........sSs.........',
  '.........sSs.........',
  '.........sSs.........',
  '.........sSs.........',
  '.........sSs.........',
];

const SPRITE_WIDTH = 21;
const SPRITE_HEIGHT = 27;

const BlueSpiderLilySprite: React.FC<{ size: number }> = React.memo(({ size }) => {
  const pixelHeight = size * (SPRITE_HEIGHT / SPRITE_WIDTH);

  return (
    <svg
      width={size}
      height={pixelHeight}
      viewBox={`0 0 ${SPRITE_WIDTH} ${SPRITE_HEIGHT}`}
      shapeRendering="crispEdges"
      style={{ imageRendering: 'pixelated', display: 'block' }}
    >
      {SPRITE_ROWS.map((row, y) =>
        row.split('').map((ch, x) => {
          const color = PIXEL_COLORS[ch];
          if (!color) return null;
          return (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={color}
            />
          );
        })
      )}
    </svg>
  );
});
BlueSpiderLilySprite.displayName = 'BlueSpiderLilySprite';

/* ------------------------------------------------------------------ */
/*  Field component                                                    */
/* ------------------------------------------------------------------ */

export default function SpiderLilyField({
  count = 16,
  height = 180,
  maxAngle = 28,
  interactionRadius = 900,
  flowerSize = 48,
}: SpiderLilyFieldProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const flowerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const currentAnglesRef = useRef<number[]>([]);
  const pointerPosRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const lilies = useMemo<LilyConfig[]>(() => {
    return Array.from({ length: count }, (_, idx) => ({
      id: idx,
      leftPercent: ((idx + 0.5) / count) * 92 + 4,
      scale: 0.8 + (idx % 3) * 0.1,
      phaseOffset: idx * 0.8,
      zIndex: 1 + (idx % 3),
    }));
  }, [count]);

  useEffect(() => {
    currentAnglesRef.current = new Array(lilies.length).fill(0);
    let animationFrameId: number;

    const updatePointer = (e: PointerEvent): void => {
      pointerPosRef.current = { x: e.clientX, y: e.clientY, active: true };
    };

    const clearPointer = (): void => {
      pointerPosRef.current.active = false;
    };

    const animate = (time: number): void => {
      const containerEl = containerRef.current;
      if (!containerEl) {
        animationFrameId = requestAnimationFrame(animate);
        return;
      }

      // One layout read per frame instead of one per flower.
      const containerRect = containerEl.getBoundingClientRect();
      const pointer = pointerPosRef.current;

      lilies.forEach((lily, index) => {
        const el = flowerRefs.current[index];
        if (!el) return;

        // 1. Gentle staggered wind wave across the field
        const windWave =
          Math.sin(time / 700 + lily.phaseOffset) * 4 +
          Math.cos(time / 1100 + lily.phaseOffset * 0.5) * 2;

        // 2. Global "wind" from the pointer — wide falloff so every flower
        //    in the field leans, not just the ones near the cursor.
        let interactionAngle = 0;
        if (pointer.active) {
          const pointerX = pointer.x - containerRect.left;
          const pointerY = pointer.y - containerRect.top;

          const flowerX = (lily.leftPercent / 100) * containerRect.width;
          const flowerY = containerRect.height * 0.7;

          const dx = flowerX - pointerX;
          const dy = flowerY - pointerY;
          const dist = Math.hypot(dx, dy);

          // Smooth falloff that never hits zero -> whole field responds.
          const strength = 1 / (1 + dist / interactionRadius);
          const direction = dx >= 0 ? 1 : -1;
          interactionAngle = direction * strength * maxAngle;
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
  }, [lilies, maxAngle, interactionRadius]);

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
          <BlueSpiderLilySprite size={flowerSize} />
        </div>
      ))}
    </div>
  );
}