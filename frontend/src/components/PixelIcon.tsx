import type { ReactElement } from 'react';

const ICONS = {
  sun: [
    '...XX...',
    '...XX...',
    '..XXXX..',
    'XXXXXXXX',
    'XXXXXXXX',
    '..XXXX..',
    '...XX...',
    '...XX...',
  ],
  moon: [
    '..XXXX..',
    '.XXX....',
    'XXX.....',
    'XXX.....',
    'XXX.....',
    'XXX.....',
    '.XXX....',
    '..XXXX..',
  ],
  calendar: [
    '..X..X..',
    '.XXXXXX.',
    '.XXXXXX.',
    '.X....X.',
    '.X.XX.X.',
    '.X....X.',
    '.XXXXXX.',
    '........',
  ],
  pin: [
    '..XXXX..',
    '.X....X.',
    'X..XX..X',
    'X..XX..X',
    '.X....X.',
    '..XXXX..',
    '...XX...',
    '...XX...',
  ],
  users: [
    '..XXXX..',
    '..XXXX..',
    '........',
    '.XXXXXX.',
    'XXXXXXXX',
    'XXXXXXXX',
    'XXXXXXXX',
    '........',
  ],
  bulb: [
    '..XXXX..',
    '.X....X.',
    '.X....X.',
    '..XXXX..',
    '...XX...',
    '...XX...',
    '..XXXX..',
    '........',
  ],
  star: [
    '...XX...',
    '...XX...',
    'XXXXXXXX',
    '.XXXXXX.',
    '..XXXX..',
    '.XX..XX.',
    'X......X',
    '........',
  ],
  chevron: [
    '........',
    '..X.....',
    '...X....',
    '....X...',
    '.....X..',
    '....X...',
    '...X....',
    '..X.....',
  ],
  check: [
    '........',
    '......XX',
    '.....XX.',
    'X...XX..',
    'XX.XX...',
    '.XXX....',
    '..X.....',
    '........',
  ],
  plus: [
    '........',
    '...XX...',
    '...XX...',
    '.XXXXXX.',
    '.XXXXXX.',
    '...XX...',
    '...XX...',
    '........',
  ],
  minus: [
    '........',
    '........',
    '........',
    '.XXXXXX.',
    '.XXXXXX.',
    '........',
    '........',
    '........',
  ],
};

export type IconName = keyof typeof ICONS;
export type SpriteName = keyof typeof SPRITES;

type PixelIconProps = {
  name: IconName;
  size?: number;
  className?: string;
};

export default function PixelIcon({ name, size = 16, className = '' }: PixelIconProps) {
  const grid = ICONS[name];
  if (!grid) return null;

  const h = grid.length;
  const w = grid[0].length;
  const rects: ReactElement[] = [];

  grid.forEach((row: string, y: number) => {
    let x = 0;
    while (x < row.length) {
      if (row[x] === 'X') {
        let len = 1;
        while (row[x + len] === 'X') len += 1;
        rects.push(<rect key={`${y}-${x}`} x={x} y={y} width={len} height={1} />);
        x += len;
      } else {
        x += 1;
      }
    }
  });

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={size}
      height={size}
      fill="currentColor"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {rects}
    </svg>
  );
}

/* ---------- Bigger pixel-art sprites ---------- */
const SPRITES = {
  trophy: {
    palette: { X: 'var(--c-accent-3)', O: 'var(--c-surface)' },
    grid: [
      '................',
      '...XXXXXXXXXX...',
      '...X........X...',
      '...X...OO...X...',
      '...X..OOOO..X...',
      '....X......X....',
      '.....X....X.....',
      '......X..X......',
      '.......XX.......',
      '.......XX.......',
      '.......XX.......',
      '......XXXX......',
      '.....XXXXXX.....',
      '....XXXXXXXX....',
      '................',
      '................',
    ],
  },
};

type PixelSpriteProps = {
  name: SpriteName;
  size?: number;
  className?: string;
};

export function PixelSprite({ name, size = 128, className = '' }: PixelSpriteProps) {
  const sprite = SPRITES[name];
  if (!sprite) return null;

  const { grid, palette } = sprite;
  const h = grid.length;
  const w = grid[0].length;
  const rects: ReactElement[] = [];

  grid.forEach((row: string, y: number) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') {
        x += 1;
        continue;
      }
      let len = 1;
      while (row[x + len] === ch) len += 1;
      rects.push(
        <rect key={`${y}-${x}`} x={x} y={y} width={len} height={1} fill={palette[ch as keyof typeof palette] || 'currentColor'} />
      );
      x += len;
    }
  });

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {rects}
    </svg>
  );
}