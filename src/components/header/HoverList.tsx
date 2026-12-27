/*
  A list of menu links with one orange block behind the hovered link.

  First hover: the block jumps to the link without animation ("primed"), then
  fades in while its round corners turn square. Moving to another link slides
  the same block there. Leaving the list fades it out.
*/
import { useRef, useState } from 'react';
import type { MenuLink } from '../../data/site';
import { MenuIcon } from './icons';

type Block = { x: number; y: number; w: number; h: number; on: boolean; primed: boolean };

export default function HoverList({ links }: { links: MenuLink[] }) {
  const [block, setBlock] = useState<Block>({ x: 0, y: 0, w: 0, h: 0, on: false, primed: false });
  const [target, setTarget] = useState(-1);
  const isOn = useRef(false);
  const frame = useRef(0);

  function show(el: HTMLElement, index: number) {
    const box = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    setTarget(index);
    cancelAnimationFrame(frame.current);
    if (isOn.current) {
      setBlock({ ...box, on: true, primed: false });
      return;
    }
    isOn.current = true;
    // Put the block in place first, then show it on the next frame.
    setBlock({ ...box, on: false, primed: true });
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => setBlock({ ...box, on: true, primed: false }));
    });
  }

  function hide() {
    cancelAnimationFrame(frame.current);
    isOn.current = false;
    setTarget(-1);
    setBlock((b) => ({ ...b, on: false, primed: false }));
  }

  return (
    <div className="hover-list" onMouseLeave={hide}>
      <span
        className={`hover-block${block.on ? ' is-on' : ''}${block.primed ? ' is-primed' : ''}`}
        style={{
          width: block.w,
          height: block.h,
          transform: `translate3d(${block.x}px, ${block.y}px, 0) scale(${block.on ? 1 : 0.99})`,
        }}
        aria-hidden="true"
      />
      {links.map((link, i) => (
        <a
          key={link.label}
          href={link.href}
          className={`mega-link${target === i ? ' is-target' : ''}`}
          onMouseEnter={(e) => show(e.currentTarget, i)}
          onFocus={(e) => show(e.currentTarget, i)}
          onBlur={hide}
        >
          <MenuIcon name={link.icon} />
          <span>{link.label}</span>
        </a>
      ))}
    </div>
  );
}
