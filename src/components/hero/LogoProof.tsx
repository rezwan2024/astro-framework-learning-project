/*
  The logo grid under the hero. Hovering (or focusing, or tapping) a logo opens
  an info card above it. Linked logos blur into a "Case study" or "Website"
  label; the others turn bright white.

  React is used here because the grid keeps state: which logo is active and how
  far its card must shift sideways to stay on screen.
*/
import { useEffect, useRef, useState } from 'react';
import { hero, proof } from '../../data/site';
import { ProofLogo } from './HeroLogos';

const CARD = 384;
const EDGE = 16;

export default function LogoProof() {
  const [active, setActive] = useState(-1);
  const [shift, setShift] = useState<Record<number, number>>({});
  const cells = useRef<(HTMLLIElement | null)[]>([]);
  /* When the current card was opened, so a click right after hovering does not close it again. */
  const openedAt = useRef(0);

  function open(i: number) {
    openedAt.current = Date.now();
    setActive(i);
  }
  function toggle(i: number) {
    if (active === i && Date.now() - openedAt.current > 350) setActive(-1);
    else open(i);
  }

  /* Move each card sideways just enough to keep it 16px inside the screen. */
  function measure() {
    const view = document.documentElement.clientWidth;
    const width = Math.min(CARD, view - EDGE * 2);
    const next: Record<number, number> = {};
    cells.current.forEach((cell, i) => {
      if (!cell) return;
      const r = cell.getBoundingClientRect();
      const wanted = r.left + r.width / 2 - width / 2;
      const clamped = Math.min(Math.max(wanted, EDGE), view - EDGE - width);
      next[i] = Math.round((clamped - wanted) * 100) / 100;
    });
    setShift(next);
  }

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-logo-cell]')) setActive(-1);
    };
    document.addEventListener('click', close);
    return () => { window.removeEventListener('resize', measure); document.removeEventListener('click', close); };
  }, []);

  return (
    <div className="proof">
      <ul className="proof__grid" aria-label="Client logos">
        <li className="proof__heading hairline" style={{ order: 2 }}>
          <span className="eyebrow">{hero.proofTitle}</span>
        </li>
        {proof.map((item, i) => {
          const isActive = active === i;
          const s = shift[i] ?? 0;
          const mark = (
            <>
              <span className="proof__mark" aria-hidden="true"><ProofLogo id={item.id} /></span>
              {item.link && (
                <span className="proof__label" aria-hidden="true"><span className="chip">{item.link.label}</span></span>
              )}
            </>
          );
          return (
            <li
              key={item.id}
              ref={(el) => { cells.current[i] = el; }}
              className="proof__cell hairline"
              style={{ order: item.order }}
              data-logo-cell
              data-active={isActive ? '' : undefined}
              onMouseEnter={() => open(i)}
              onMouseLeave={() => setActive((a) => (a === i ? -1 : a))}
              onFocus={() => { if (active !== i) open(i); }}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setActive((a) => (a === i ? -1 : a)); }}
            >
              {item.link ? (
                <a href={item.link.href} className="proof__trigger" data-linked aria-label={`${item.name}: ${item.link.label}`}>{mark}</a>
              ) : (
                <button type="button" className="proof__trigger" aria-label={item.name} aria-expanded={isActive} onClick={() => toggle(i)}>{mark}</button>
              )}
              <div
                className="proof__tip"
                aria-hidden={!isActive}
                style={{ ['--tip-shift' as string]: `${s}px`, ['--tip-origin' as string]: `${CARD / 2 - s}px` }}
              >
                <div className="proof__surface">
                  <span className="proof__glass hairline" aria-hidden="true" />
                  <div className="proof__content">
                    <p className="proof__text">{item.text}</p>
                    {item.stats && (
                      <div className="proof__stats">
                        {item.stats.map((st) => (
                          <p key={st.label}><span className="proof__value">{st.value}</span><span className="proof__stat-label">{st.label}</span></p>
                        ))}
                      </div>
                    )}
                    <div className="proof__backed">
                      <p className="proof__backed-label">{item.backedLabel}</p>
                      {item.backers.length > 0 && (
                        <div className="proof__badges">
                          {item.backers.map((b) => (
                            <a key={b.name} href="#" className="proof__badge chip" tabIndex={isActive ? 0 : -1}>
                              <span className="proof__badge-mark" style={{ color: b.color }}>{b.name.slice(0, 1)}</span>
                              {b.name}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="proof__rule proof__rule--top" />
      <div className="proof__rule proof__rule--bottom" />
    </div>
  );
}
