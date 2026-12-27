/* Icons for the header. Menu icons come from the Phosphor icon set (duotone). */
import {
  Browser, SketchLogo, MegaphoneSimple, FilmSlate, Code, Stack, Shuffle, Wrench,
  TrendUp, Binoculars, Circuitry, CompassRose, Compass, UsersThree, Scroll,
  Ranking, Kanban, Newspaper, Strategy, Handshake, Images, CoinVertical,
} from '@phosphor-icons/react';
import type { IconName } from '../../data/site';

const map = {
  browser: Browser, sketch: SketchLogo, megaphone: MegaphoneSimple, film: FilmSlate,
  code: Code, stack: Stack, shuffle: Shuffle, wrench: Wrench, trend: TrendUp,
  binoculars: Binoculars, circuitry: Circuitry, compassRose: CompassRose,
  compass: Compass, users: UsersThree, scroll: Scroll, ranking: Ranking,
  kanban: Kanban, newspaper: Newspaper, strategy: Strategy, handshake: Handshake,
  images: Images, coin: CoinVertical,
} as const;

export function MenuIcon({ name }: { name: IconName }) {
  const Icon = map[name];
  return <Icon weight="duotone" className="mega-link__icon" aria-hidden="true" />;
}

/*
  Small pinwheel plus: two bent pieces with a slanted gap through the middle.
  It turns 45 degrees to become an "x" when a menu is open.
*/
export function PlusIcon({ className = '', tight = false }: { className?: string; tight?: boolean }) {
  return (
    <svg
      className={className}
      viewBox={tight ? '3.700 3.050 9.600 9.900' : '0 0 17 16'}
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M4.200 7.280h2.950l0.700-0.700V3.550h1.380v2.780L6.900 8.680H4.200z" />
      <path d="M12.800 8.720H9.850l-0.700 0.700v3.030H7.770V9.670l2.330-2.350h2.700z" />
    </svg>
  );
}

/*
  The wordmark, drawn by hand as one heavy line.
  Its style: square letters of even weight, corners cut at 45 degrees instead of rounded,
  and small "stencil" breaks where a stroke stops short of the one it would meet.
  The letter shapes are my own. Lines that run past the top or bottom are cut off flat by the frame.
*/
export function Logo({ name }: { name: string }) {
  return (
    <svg className="wordmark" viewBox="0 0 100 20" fill="none" stroke="currentColor" strokeWidth="2.9" strokeLinejoin="miter" role="img" aria-label={name}>
      {/* P: the bowl stops short of the stem */}
      <path d="M1.45 21V1.45H10.4L14.35 5.2V8.3L11.1 11.55H5.2" />
      {/* R: the same bowl, with a leg that drops straight after a short slant */}
      <path d="M20.95 21V1.45H29.9L33.85 5.2V8.3L30.6 11.55H24.7M29.3 11.55L33.85 16.1V21" />
      {/* A: an arch with a bar that reaches only the right side */}
      <path d="M40.45 21V5.2L44.2 1.45H50.7L54.65 5.2V21M44.6 12.7H54.65" />
      {/* X: one full stroke, the other broken where they cross */}
      <path d="M58.9 -1L74.1 21M74.1 -1L68.35 7.3M64.65 12.7L58.9 21" />
      {/* I */}
      <path d="M79.25 -1V21" />
      {/* S: three bars joined by cut corners */}
      <path d="M98.55 1.45H89.8L85.85 5.2V6.75L89.1 10H95.3L98.55 13.25V14.8L94.8 18.55H85.25" />
    </svg>
  );
}
